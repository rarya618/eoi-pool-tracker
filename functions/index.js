import { onSchedule } from "firebase-functions/v2/scheduler";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { pullLatestSnapshot } from "./skillselect.js";
import { writeSnapshot } from "./snapshot.js";

initializeApp();

export const pullSkillSelectData = onSchedule(
  {
    schedule: "0 6 2 * *",
    timeZone: "Australia/Sydney",
    region: "australia-southeast1",
    memory: "512MiB",
    timeoutSeconds: 300,
  },
  async () => {
    const snapshot = await pullLatestSnapshot();
    logger.info(`Pulled ${snapshot.occupations.length} occupation/subclass rows for ${snapshot.asAtMonth}`);
    const { subclasses } = await writeSnapshot(getFirestore(), snapshot);
    logger.info(`Wrote ${subclasses.length} round document(s) and history entries to Firestore.`);
  },
);
