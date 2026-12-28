# EOI Pool Tracker

Community-built Expression of Interest (EOI) pool tracker for Australian subclass 189 and 190 skilled migration, live at [eoi-pool-tracker.web.app](https://eoi-pool-tracker.web.app).

Free, independent and ad-free. Not affiliated with the Department of Home Affairs and not migration advice.

## What's in the app

- **Points calculator (`/calculator`):** work out your SkillSelect points score across age, English, employment, education and partner factors. Covers both the current test and the [new points test](https://www.legislation.gov.au/F2026L01742/asmade/text) for applications lodged from 1 July 2027.
- **Invitation rounds (`/rounds`):** browse historical cutoff points and pool counts by occupation and subclass.
- **Trends (`/trends`):** chart how point cutoffs move over time.
- **Profile & account (`/profile`, `/account`):** optional sign-in (email/password or Google via Firebase Auth) to keep your points and target occupation saved.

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
