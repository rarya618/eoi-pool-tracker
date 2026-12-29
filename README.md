# MigraPlan

A points planner for Australian skilled visas (subclass 189, 190 and 491), with past SkillSelect invitation rounds, live at [migraplan.russal.dev](https://migraplan.russal.dev/).

Free, independent and ad-free. Not affiliated with the Department of Home Affairs and not migration advice.

## What's in the app

The site uses the [new points test](https://www.legislation.gov.au/F2026L01742/asmade/text), for visas lodged from 1 July 2027. Everything about the old test, for visas lodged by 30 June 2027, lives together under `/old`. Scores from the two tests aren't comparable. Rounds are assigned to a test by month in `src/lib/scoring.ts`.

- **Planner (`/new/calculator`):** the home page. Work out your points, see what they're made of, and try steps that would raise them. Answers are saved in the browser only.
- **Old test (`/old`):** the old calculator (`/old/calculator`), the lowest invited score for every occupation and subclass with monthly history (`/old/trends`), and results for each SkillSelect month with CSV download (`/old/rounds`).
- **New test results (`/new/trends`, `/new/rounds`):** the same two pages for new-test rounds. They join the navigation once a round has used the new test.
- **Privacy policy (`/privacy`):** what the app keeps and how to have it deleted. Google requires it for sign-in, so keep it accurate.
- **Account (`/profile`, `/account`):** hidden for now with `ACCOUNTS_ENABLED` in `src/lib/features.ts`. Optional sign-in (email/password or Google via Firebase Auth). It only holds sign-in details, like a name and email.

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
| `npm run build` | Type-check and build into `dist/`, with the privacy policy as ready-made HTML |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build locally |

## Data pipeline

The frontend reads occupation and round snapshots from Firestore (`src/lib/data.ts`).

- `pullSkillSelectData` (`functions/index.js`) runs on a monthly schedule (6am Sydney time on the 2nd of each month) and pulls directly from the Department of Employment's public SkillSelect EOI Data dashboard.
- `functions/scripts/import-xlsx.js` backfills historical snapshots exported as `.xlsx` files from the SkillSelect dashboard:

```bash
cd functions
node scripts/import-xlsx.js <file.xlsx>         # dry run
node scripts/import-xlsx.js --write <file.xlsx> # write to Firestore
```

## License

[Apache-2.0](LICENSE)
