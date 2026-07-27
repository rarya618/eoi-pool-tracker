# EOI Tracker

Community-built EOI pool tracker for Australian subclass 189/190 skilled
migration — SkillSelect points calculator and invitation round history.

Free, independent, ad-free. Not affiliated with the Department of Home
Affairs; not migration advice.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Data

The frontend reads live occupation and round data from Firestore
(`src/lib/data.ts`, `src/lib/firebase.ts`). Firestore is populated monthly by
the `pullSkillSelectData` Cloud Function (`functions/`), which pulls directly
from the Department of Employment's public SkillSelect EOI Data dashboard.
`src/data/occupations.ts` and `src/data/rounds.ts` now hold only the shared
TypeScript types.
