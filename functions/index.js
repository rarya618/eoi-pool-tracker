import { onSchedule } from "firebase-functions/v2/scheduler";
import { onRequest } from "firebase-functions/v2/https";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { pullLatestSnapshot } from "./skillselect.js";

initializeApp();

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

async function runPull({ debug = false, skipMonthFilter = false, month = null } = {}) {
  const db = getFirestore();
  const snapshot = await pullLatestSnapshot({ debug, skipMonthFilter, month });

  if (snapshot.debug) {
    return snapshot;
  }

  logger.info(`Pulled ${snapshot.occupations.length} occupation/subclass rows for ${snapshot.asAtMonth}`);

  const bySubclass = new Map();
  for (const occ of snapshot.occupations) {
    if (!bySubclass.has(occ.subclass)) bySubclass.set(occ.subclass, []);
    bySubclass.get(occ.subclass).push(occ);
  }

  const batch = db.batch();
  const pulledAt = FieldValue.serverTimestamp();

  for (const [subclass, occs] of bySubclass) {
    const roundId = `${snapshot.asAtMonth.replace("/", "-")}_${subclass}`;
    const roundRef = db.collection("rounds").doc(roundId);
    batch.set(roundRef, {
      asAtMonth: snapshot.asAtMonth,
      subclass,
      totalInvitations: occs.reduce((sum, o) => sum + o.invitedCount, 0),
      results: occs.map((o) => ({
        anzsco: o.anzsco,
        name: o.name,
        cutoff: o.minInvitedScore,
        invited: o.minInvitedScore !== null,
      })),
      source: "SkillSelect EOI Data dashboard (Department of Employment)",
      derivedNote: "Cutoff is the minimum Score among EOIs with status INVITED for this occupation/subclass in this snapshot month — a derived proxy, not a republished Department outcome-report figure.",
      pulledAt,
    });

    for (const o of occs) {
      const occRef = db.collection("occupations").doc(o.anzsco);
      batch.set(
        occRef,
        {
          anzsco: o.anzsco,
          name: o.name,
          proRata: PRO_RATA_ANZSCO.has(o.anzsco),
          updatedAt: pulledAt,
        },
        { merge: true },
      );

      const historyRef = occRef.collection("history").doc(`${snapshot.asAtMonth.replace("/", "-")}_${subclass}`);
      batch.set(historyRef, {
        asAtMonth: snapshot.asAtMonth,
        subclass,
        cutoff: o.minInvitedScore,
        invited: o.minInvitedScore !== null,
        invitedCount: o.invitedCount,
        pulledAt,
      });
    }
  }

  await batch.commit();
  logger.info(`Wrote ${bySubclass.size} round document(s) and history entries to Firestore.`);
  return { asAtMonth: snapshot.asAtMonth, subclasses: Array.from(bySubclass.keys()) };
}

export const pullSkillSelectData = onSchedule(
  {
    schedule: "0 6 2 * *",
    timeZone: "Australia/Sydney",
    region: "australia-southeast1",
    memory: "512MiB",
    timeoutSeconds: 300,
  },
  async () => {
    await runPull();
  },
);

// Manual trigger for testing / on-demand refresh (not linked from the app UI).
export const pullSkillSelectDataNow = onRequest(
  { region: "australia-southeast1", memory: "512MiB", timeoutSeconds: 300 },
  async (req, res) => {
    try {
      const result = await runPull({
        debug: req.query.debug === "1",
        skipMonthFilter: req.query.skipMonthFilter === "1",
        month: req.query.month || null,
      });
      res.status(200).json({ ok: true, ...result });
    } catch (err) {
      logger.error(err);
      res.status(500).json({ ok: false, error: String(err) });
    }
  },
);
