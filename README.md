# EOI Pool Tracker

Community-built Expression of Interest (EOI) pool tracker for Australian subclass 189, 190 and 491 skilled migration, live at [eoi-pool-tracker.web.app](https://eoi-pool-tracker.web.app).

Free, independent and ad-free. Not affiliated with the Department of Home Affairs and not migration advice.

## What's in the app

The planner, occupations and rounds pages are split into the old points test (`/old/…`, visas lodged by 30 June 2027) and the new one (`/new/…`, visas lodged from 1 July 2027). Scores from the two tests aren't comparable. Rounds are assigned to a test by month in `src/lib/scoring.ts`.

- **Planner (`/old/calculator`, `/new/calculator`):** the home page. Work out your points, see what they're made of, compare them with past lowest invited scores for your occupation, and try steps that would raise them. The new side uses the [new points test](https://www.legislation.gov.au/F2026L01742/asmade/text). Answers are saved in the browser only.
- **Occupations (`/old/trends`, `/new/trends`):** the latest lowest invited score for every occupation and subclass, with month-by-month history for each.
- **Rounds (`/old/rounds`, `/new/rounds`):** results for each SkillSelect month, with CSV download.
- **Account (`/profile`, `/account`):** optional sign-in (email/password or Google via Firebase Auth). It stores a name and email only.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Firebase Firestore, Firebase Auth, Firebase Cloud Functions (v2, `australia-southeast1`), Firebase Hosting
- **Linting:** Oxlint

## Running locally

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build into `dist/` |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build locally |

## Data pipeline

The frontend reads occupation and round snapshots from Firestore (`src/lib/data.ts`).

- `pullSkillSelectData` (`functions/index.js`) runs on a monthly schedule (6am Sydney time on the 2nd of each month) and pulls directly from the Department of Employment's public SkillSelect EOI Data dashboard.
- `pullSkillSelectDataNow` is an HTTP trigger for on-demand refreshes.
- `functions/scripts/import-xlsx.js` backfills historical snapshots exported as `.xlsx` files from the SkillSelect dashboard:

```bash
cd functions
node scripts/import-xlsx.js <file.xlsx>         # dry run
node scripts/import-xlsx.js --write <file.xlsx> # write to Firestore
```

## License

[Apache-2.0](LICENSE)
