import { onSchedule } from "firebase-functions/v2/scheduler";
import { onRequest } from "firebase-functions/v2/https";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { pullLatestSnapshot } from "./skillselect.js";
import { writeSnapshot } from "./snapshot.js";

initializeApp();

async function runPull({ debug = false, skipMonthFilter = false, month = null } = {}) {
  const db = getFirestore();
  const snapshot = await pullLatestSnapshot({ debug, skipMonthFilter, month });

  if (snapshot.debug) {
    return snapshot;
  }

  logger.info(`Pulled ${snapshot.occupations.length} occupation/subclass rows for ${snapshot.asAtMonth}`);
  const { subclasses } = await writeSnapshot(db, snapshot);
  logger.info(`Wrote ${subclasses.length} round document(s) and history entries to Firestore.`);
  return { asAtMonth: snapshot.asAtMonth, subclasses };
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
