// Imports SkillSelect EOI snapshots from the public dashboard's Excel export
// into Firestore, producing the same documents as the scheduled pull.
//
// Export (one file per month) from
// https://api.dynamic.reports.employment.gov.au/anonap/extensions/hSKLS02_SkillSelect_EOI_Data/hSKLS02_SkillSelect_EOI_Data.html
//   EOI Parameters: pick one "As At Month", leave Visa Type / EOI Status unfiltered,
//   set Occupations = Yes and Points = Yes → Next → right-click table → Export data.
//
// Usage (from functions/, with Application Default Credentials):
//   node scripts/import-xlsx.js <file.xlsx> [...]           # dry run: prints totals only
//   node scripts/import-xlsx.js --write <file.xlsx> [...]   # writes to Firestore

import ExcelJS from "exceljs";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { shapeSnapshot, writeSnapshot } from "../snapshot.js";

const PROJECT_ID = "eoi-pool-tracker";
const EXPECTED_HEADERS = ["As At Month", "Visa Type", "Occupation", "EOI Status", "Points", "Count EOIs"];

function cellText(cell) {
  const v = cell.value;
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v;
  if (typeof v === "object" && "richText" in v) return v.richText.map((r) => r.text).join("");
  if (typeof v === "object" && "result" in v) return String(v.result);
  return String(v).trim();
}

function toAsAtMonth(value) {
  // Exported as an Excel date (last day of the month); ExcelJS returns a UTC Date.
  if (value instanceof Date) {
    return `${String(value.getUTCMonth() + 1).padStart(2, "0")}/${value.getUTCFullYear()}`;
  }
  const m = /^(\d{2})\/(\d{4})$/.exec(value);
  if (m) return value;
  throw new Error(`Unrecognised "As At Month" value: ${value}`);
}

async function readExport(path) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);
  const ws = wb.worksheets[0];

  const headers = ws.getRow(1).values.slice(1).map((h) => String(h ?? "").trim());
  if (EXPECTED_HEADERS.some((h, i) => headers[i] !== h)) {
    throw new Error(`${path}: unexpected columns ${JSON.stringify(headers)} (expected ${JSON.stringify(EXPECTED_HEADERS)})`);
  }

  const months = new Set();
  const rows = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const [month, visaType, occupation, status, points, count] = [1, 2, 3, 4, 5, 6].map((c) => cellText(row.getCell(c)));
    months.add(toAsAtMonth(month));
    const countSuppressed = count === "<20";
    rows.push({
      occupationRaw: occupation,
      visaTypeRaw: visaType,
      eoiStatus: status,
      score: Number(points),
      count: countSuppressed ? 0 : Number(count) || 0,
      countSuppressed,
    });
  });

  if (months.size !== 1) {
    throw new Error(`${path}: expected exactly one "As At Month", found ${JSON.stringify([...months])}`);
  }
  return { asAtMonth: [...months][0], rows };
}

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const files = args.filter((a) => a !== "--write");
  if (!files.length) {
    console.error("Usage: node scripts/import-xlsx.js [--write] <export.xlsx> [...]");
    process.exit(1);
  }

  const snapshots = [];
  for (const file of files) {
    const { asAtMonth, rows } = await readExport(file);
    const snapshot = shapeSnapshot(asAtMonth, rows);
    snapshots.push(snapshot);

    const bySubclass = {};
    for (const o of snapshot.occupations) {
      bySubclass[o.subclass] ??= { occupations: 0, withInvites: 0, invited: 0 };
      bySubclass[o.subclass].occupations++;
      if (o.minInvitedScore !== null) bySubclass[o.subclass].withInvites++;
      bySubclass[o.subclass].invited += o.invitedCount;
    }
    console.log(`\n${file}\n  As At Month ${asAtMonth}: ${rows.length} rows, ${snapshot.suppressedInvitedRows} INVITED rows shown as '<20'`);
    console.table(bySubclass);
  }

  if (!write) {
    console.log("\nDry run: nothing written. Re-run with --write to import.");
    return;
  }

  initializeApp({ projectId: PROJECT_ID });
  const db = getFirestore();
  for (const snapshot of snapshots) {
    const { subclasses, writeCount } = await writeSnapshot(db, snapshot, {
      source: "SkillSelect EOI Data dashboard Excel export (Department of Employment)",
      countsSuppressed: true,
    });
    console.log(`Wrote ${snapshot.asAtMonth}: ${subclasses.join(", ")} (${writeCount} documents)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
