---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/pages/Calculator.tsx","src/pages/Trends.tsx","src/pages/Rounds.tsx","src/pages/About.tsx","src/pages/Account.tsx","src/pages/Profile.tsx"]
---

# EOI Tracker app

Scope: every route of the app. Mode: Operate.
Audience: people planning skilled migration months or years ahead.
Job: know my score under the test that will apply, see it against real cutoffs for my occupation, and work out what raises it.
Proof: SkillSelect rounds in Firestore; legislation for both tests. No invented claims.
Constraints: scoring rules unchanged; old URLs keep working; old cutoffs never sit beside new-test scores; 65 is a minimum, never a promise.

Pages: the new-test planner is the home page (`/` goes to it). Everything for the old test sits together under `/old`: its calculator, Occupations (latest cutoffs, opens one occupation) and Rounds (months, opens one month). Answers persist in the browser only.

## Direction contract

- **THESIS:** A score is a strip of coloured, engraved segments you can lengthen. Refuses the form-plus-score-card dashboard.
- **OWN-WORLD:** Australian polymer banknote colour: plum shell, white and pale lilac ground, one saturated hue per points factor used at full strength everywhere that factor appears, fine guilloche line work inside the score strip only. Archivo, wide and heavy for figures. No currency symbols, portraits or note layouts.
- **STORY:** I see my points and what they are made of, where past cutoffs fell, and which steps would move me; I try steps and see the plan total.
- **FIRST VIEWPORT:** Plum bar with navigation, plus the old test bar on old-test pages; white band with a very large score at left, occupation comparison at right, full-width strip below with the latest cutoff flagged above and the 12-month range beneath; then answers at left, "What could add points" at right. Primary action: try a step.
- **FORM:** Banknote colours, position 7 of the grounded list, chosen by the user over the rolled candidate (position 4, cricket scoreboard). seed:8d0899c5aa7bf408. Sketch: `.impeccable/mocks/decision/banknote.html`. The decision page showed this card as "the roll" by mistake; it was the designer's own suggestion.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Signature interaction: trying a step extends the strip with a paler engraved segment and shows the plan total beside the current score.
Motion: strip segments resize with one ease-out; nothing else moves.
