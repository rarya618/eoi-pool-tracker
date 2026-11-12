// Shared shaping + Firestore writing for SkillSelect EOI snapshots, used by
// both the live Qlik pull (index.js) and the dashboard Excel-export importer
// (scripts/import-xlsx.js), so both produce identical documents.

import { FieldValue } from "firebase-admin/firestore";

// Pro-rata status isn't part of the EOI dashboard's fields — it's a
// managed-ceiling designation set by policy, not derivable from EOI counts.
// Maintained here as a small, manually-updated list; cross-check against
// https://immi.homeaffairs.gov.au each program year.
const PRO_RATA_ANZSCO = new Set([
  "221111", // Accountant (General)
  "221213", // External Auditor
  "221212", // Internal Auditor
  "261111", // ICT Business Analyst
  "261312", // Developer Programmer
  "261313", // Software Engineer
  "233211", // Civil Engineer (pro-rata in some years — verify per program year)
]);

const SUBCLASSES = ["189", "190", "491"];

const DERIVED_NOTE =
  "Cutoff is the minimum Score among EOIs with status INVITED for this occupation/subclass in this snapshot month — a derived proxy, not a republished Department outcome-report figure.";

const SUPPRESSED_NOTE =
  " Imported from the dashboard's Excel export, which shows counts under 20 as '<20'; those rows count toward the cutoff but add 0 to invitation totals, so totals are lower bounds.";

function parseOccupation(raw) {
  const match = /^(\d{6})\s+(.*)$/.exec(raw ?? "");
  if (!match) return { anzsco: null, name: raw };
  return { anzsco: match[1], name: match[2] };
}

function parseVisaType(raw) {
  // e.g. "189PTS Points-Tested Stream" -> "189", "491SNR State or Territory Nominated - Regional" -> "491"
  const match = /^(\d{3})/.exec(raw ?? "");
  return match ? match[1] : null;
}

/**
 * Shapes raw rows into per-occupation / per-subclass cutoff records.
 *
 * Each row: { occupationRaw, visaTypeRaw, eoiStatus, score, count, countSuppressed? }
 * `countSuppressed` marks a '<20' row from the Excel export: it has at least
 * one EOI (so it counts toward the minimum score) but no exact count.
 */
export function shapeSnapshot(asAtMonth, rows) {
  const byOccupationSubclass = new Map();
  let totalInvitations = 0;
  let suppressedInvitedRows = 0;

  for (const row of rows) {
    const { anzsco, name } = parseOccupation(row.occupationRaw);
    const subclass = parseVisaType(row.visaTypeRaw);
    if (!anzsco || !subclass) continue;
    if (!SUBCLASSES.includes(subclass)) continue;

    const key = `${anzsco}|${subclass}`;
    if (!byOccupationSubclass.has(key)) {
      byOccupationSubclass.set(key, { anzsco, name, subclass, minInvitedScore: null, invitedCount: 0 });
    }
    const entry = byOccupationSubclass.get(key);

    const isInvited = row.eoiStatus?.toUpperCase() === "INVITED";
    const hasEois = row.countSuppressed || row.count > 0;
    if (isInvited && hasEois && Number.isFinite(row.score)) {
      if (row.countSuppressed) suppressedInvitedRows++;
      entry.invitedCount += row.count;
      totalInvitations += row.count;
      if (entry.minInvitedScore === null || row.score < entry.minInvitedScore) {
        entry.minInvitedScore = row.score;
      }
    }
  }

  return {
    asAtMonth,
    totalInvitations,
    suppressedInvitedRows,
    occupations: Array.from(byOccupationSubclass.values()),
  };
}

/**
 * Writes a shaped snapshot to `rounds/{MM-YYYY}_{subclass}` and
 * `occupations/{anzsco}` (+ `history/{MM-YYYY}_{subclass}`).
 * Doc IDs are deterministic, so re-running for the same month overwrites.
 */
export async function writeSnapshot(db, snapshot, { source, countsSuppressed = false } = {}) {
  const bySubclass = new Map();
  for (const occ of snapshot.occupations) {
    if (!bySubclass.has(occ.subclass)) bySubclass.set(occ.subclass, []);
    bySubclass.get(occ.subclass).push(occ);
  }

  // Firestore batches cap at 500 writes; commit in chunks.
  const writes = [];
  const pulledAt = FieldValue.serverTimestamp();
  const monthId = snapshot.asAtMonth.replace("/", "-");

  for (const [subclass, occs] of bySubclass) {
    writes.push([
      "set",
      `rounds/${monthId}_${subclass}`,
      {
        asAtMonth: snapshot.asAtMonth,
        subclass,
        totalInvitations: occs.reduce((sum, o) => sum + o.invitedCount, 0),
        results: occs.map((o) => ({
          anzsco: o.anzsco,
          name: o.name,
          cutoff: o.minInvitedScore,
          invited: o.minInvitedScore !== null,
        })),
        source: source ?? "SkillSelect EOI Data dashboard (Department of Employment)",
        derivedNote: DERIVED_NOTE + (countsSuppressed ? SUPPRESSED_NOTE : ""),
        countsSuppressed,
        pulledAt,
      },
    ]);

    for (const o of occs) {
      writes.push([
        "merge",
        `occupations/${o.anzsco}`,
        { anzsco: o.anzsco, name: o.name, proRata: PRO_RATA_ANZSCO.has(o.anzsco), updatedAt: pulledAt },
      ]);
      writes.push([
        "set",
        `occupations/${o.anzsco}/history/${monthId}_${subclass}`,
        {
          asAtMonth: snapshot.asAtMonth,
          subclass,
          cutoff: o.minInvitedScore,
          invited: o.minInvitedScore !== null,
          invitedCount: o.invitedCount,
          countsSuppressed,
          pulledAt,
        },
      ]);
    }
  }

  for (let i = 0; i < writes.length; i += 450) {
    const batch = db.batch();
    for (const [op, path, data] of writes.slice(i, i + 450)) {
      if (op === "merge") batch.set(db.doc(path), data, { merge: true });
      else batch.set(db.doc(path), data);
    }
    await batch.commit();
  }

  return { subclasses: Array.from(bySubclass.keys()), writeCount: writes.length };
}
