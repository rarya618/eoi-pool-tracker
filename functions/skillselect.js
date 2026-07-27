// Pulls SkillSelect EOI data directly from the Department of Employment's
// public, anonymous-access Qlik Sense app via enigma.js (Qlik's official
// open-source engine client). No scraping, no PDFs — this queries the same
// engine that powers the public dashboard at:
// https://immi.homeaffairs.gov.au/visas/working-in-australia/skillselect/previous-rounds

import Enigma from "enigma.js";
import schema from "enigma.js/schemas/12.936.0.json" with { type: "json" };
import WebSocket from "ws";

const HOST = "api.dynamic.reports.employment.gov.au";
const PREFIX = "anonap";
const APP_ID = "aaac76b5-ad30-477e-9ca0-472f8ab57fc8";
// Engine enforces a 10,000-cell-per-page limit; qWidth is 5 (4 dimensions + 1 measure).
const PAGE_SIZE = 2000;

function randKey(len) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

async function connect() {
  const xrfkey = randKey(16);
  const url = `wss://${HOST}/${PREFIX}/app/${APP_ID}?reloadUri=https%3A%2F%2F${HOST}%2F${PREFIX}%2Fapp%2F${APP_ID}&Xrfkey=${xrfkey}`;
  const qix = Enigma.create({
    schema,
    url,
    createSocket: (u) => new WebSocket(u, { headers: { "User-Agent": "Mozilla/5.0" } }),
  });
  const global = await qix.open();
  const app = await global.openDoc(APP_ID);
  return { qix, app };
}

// Lists every "As At Month" value the live app currently exposes, most
// recent first. Used both to pick the latest month and to drive backfills
// of earlier months.
export async function listAvailableMonths(app) {
  const obj = await app.createSessionObject({
    qInfo: { qType: "months" },
    qHyperCubeDef: {
      qDimensions: [{ qDef: { qFieldDefs: ["As At Month"] } }],
      qMeasures: [],
      qInitialDataFetch: [{ qTop: 0, qLeft: 0, qHeight: 200, qWidth: 1 }],
    },
  });
  const layout = await obj.getLayout();
  const cells = layout.qHyperCube.qDataPages[0].qMatrix
    .map((r) => r[0])
    .filter((c) => c.qText);

  const normalized = cells
    .map((c) => {
      const [mm, yyyy] = c.qText.split("/");
      return { text: c.qText, elemNumber: c.qElemNumber, sortKey: `${yyyy}${mm}` };
    })
    .sort((a, b) => (a.sortKey > b.sortKey ? -1 : 1));

  await app.destroySessionObject(obj.id);
  return normalized;
}

// Selects a specific "As At Month" value directly by qElemNumber (rather
// than text-matching a re-typed string against the field), since
// element-number selection is what Qlik's own UI does and avoids any
// display-format mismatch between a dimension's qText and Field.selectValues.
// Defaults to the most recent month when none is specified.
async function selectMonth(app, targetMonth) {
  const months = await listAvailableMonths(app);
  const match = targetMonth ? months.find((m) => m.text === targetMonth) : months[0];
  if (!match) return null;

  const obj = await app.createSessionObject({
    qInfo: { qType: "months" },
    qHyperCubeDef: {
      qDimensions: [{ qDef: { qFieldDefs: ["As At Month"] } }],
      qMeasures: [],
      qInitialDataFetch: [{ qTop: 0, qLeft: 0, qHeight: 200, qWidth: 1 }],
    },
  });
  await obj.selectHyperCubeValues("/qHyperCubeDef", 0, [match.elemNumber], false);
  await app.destroySessionObject(obj.id);
  return match.text;
}

async function fetchAllRows(app) {
  const obj = await app.createSessionObject({
    qInfo: { qType: "skillselect-pull" },
    qHyperCubeDef: {
      qDimensions: [
        { qDef: { qFieldDefs: ["Occupation"] } },
        { qDef: { qFieldDefs: ["Visa Type"] } },
        { qDef: { qFieldDefs: ["EOI Status"] } },
        { qDef: { qFieldDefs: ["Score"] } },
      ],
      qMeasures: [{ qDef: { qDef: "Count(1)" } }],
      qInitialDataFetch: [{ qTop: 0, qLeft: 0, qHeight: PAGE_SIZE, qWidth: 5 }],
    },
  });

  const rows = [];
  let layout = await obj.getLayout();
  let page = layout.qHyperCube.qDataPages[0];

  // Defensive retry: a fresh anonymous session's first heavy aggregation
  // (Count(1) across ~4 dimensions on a large fact table) may take real
  // server-side calc time before qDataPages is populated. Poll patiently.
  for (let attempt = 0; (!page?.qMatrix?.length) && attempt < 20; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    layout = await obj.getLayout();
    page = layout.qHyperCube.qDataPages[0];
  }

  let top = 0;

  for (;;) {
    const matrix = page?.qMatrix ?? [];
    for (const r of matrix) {
      rows.push({
        occupationRaw: r[0].qText,
        visaTypeRaw: r[1].qText,
        eoiStatus: r[2].qText,
        score: Number(r[3].qText),
        count: Number(r[4].qText) || 0,
      });
    }

    if (matrix.length < PAGE_SIZE) break;
    top += PAGE_SIZE;
    const nextPages = await obj.getHyperCubeData("/qHyperCubeDef", [
      { qTop: top, qLeft: 0, qHeight: PAGE_SIZE, qWidth: 5 },
    ]);
    page = nextPages?.[0];
    if (!page) break;
  }

  await app.destroySessionObject(obj.id);
  return rows;
}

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
 * Pulls the latest month's EOI snapshot and shapes it into
 * per-occupation / per-visa-subclass cutoff records.
 *
 * "Cutoff" here is derived (minimum Score among EOIs with status
 * INVITED for that occupation + subclass in the latest snapshot month) —
 * it is a close proxy for the officially published round cutoff, not a
 * literal republish of the Department's PDF outcome report.
 */
export async function pullLatestSnapshot({ debug = false, skipMonthFilter = false, month = null } = {}) {
  const { qix, app } = await connect();
  try {
    const monthText = skipMonthFilter ? "(no filter)" : await selectMonth(app, month);
    if (!monthText) throw new Error(`Could not select 'As At Month' value${month ? ` "${month}"` : ""}`);

    const rawRows = await fetchAllRows(app);

    if (debug) {
      return {
        debug: true,
        monthText,
        rawRowCount: rawRows.length,
        sample: rawRows.slice(0, 10),
      };
    }

    const byOccupationSubclass = new Map();
    let totalInvitations = 0;

    for (const row of rawRows) {
      const { anzsco, name } = parseOccupation(row.occupationRaw);
      const subclass = parseVisaType(row.visaTypeRaw);
      if (!anzsco || !subclass) continue;
      if (!["189", "190", "491"].includes(subclass)) continue;

      const key = `${anzsco}|${subclass}`;
      if (!byOccupationSubclass.has(key)) {
        byOccupationSubclass.set(key, { anzsco, name, subclass, minInvitedScore: null, invitedCount: 0 });
      }
      const entry = byOccupationSubclass.get(key);

      const isInvited = row.eoiStatus?.toUpperCase() === "INVITED";
      if (isInvited && row.count > 0) {
        entry.invitedCount += row.count;
        totalInvitations += row.count;
        if (entry.minInvitedScore === null || row.score < entry.minInvitedScore) {
          entry.minInvitedScore = row.score;
        }
      }
    }

    return {
      asAtMonth: monthText,
      totalInvitations,
      occupations: Array.from(byOccupationSubclass.values()),
    };
  } finally {
    await qix.close();
  }
}
