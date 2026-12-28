---
name: EOI Tracker
description: A points planner for Australian skilled visas, built around a score drawn as a strip of coloured, engraved segments.
colors:
  shell: "#43154f"
  shell-deep: "#2f0d38"
  shell-text: "#e6d0ec"
  gold: "#f0b417"
  ground: "#f7f3f9"
  surface: "#ffffff"
  empty: "#eee6f1"
  line: "#e2d5e7"
  edge: "#8f7499"
  muted: "#654a70"
  ink: "#2a1033"
  error: "#b3261e"
  age: "#5a1f6b"
  english: "#2464b4"
  work: "#c23a1f"
  education: "#187a4f"
  extra: "#f0b417"
  extra-dark: "#855a00"
  partner: "#b0378a"
  nomination: "#0b7285"
  age-tint: "#e3d5e7"
  english-tint: "#d3e0f1"
  work-tint: "#f5d8d1"
  education-tint: "#cde5da"
  extra-tint: "#fcecc4"
  partner-tint: "#f1d6e8"
  nomination-tint: "#cbe2e7"
typography:
  figure:
    fontFamily: "Archivo, sans-serif"
    fontSize: "92px"
    fontWeight: 800
    lineHeight: 0.82
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
  page-title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "36px"
    fontWeight: 800
    lineHeight: "40px"
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 112"
  stat:
    fontFamily: "Archivo, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.25
    fontVariation: "'wdth' 112"
  section-title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "22px"
    fontWeight: 700
  subsection-title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: "28px"
  row-points:
    fontFamily: "Archivo, sans-serif"
    fontSize: "21px"
    fontWeight: 800
    lineHeight: 1.25
  body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.375
  note:
    fontFamily: "Archivo, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.625
rounded:
  sm: "2px"
  bar: "3px"
  badge: "5px"
  md: "6px"
  control: "7px"
  lg: "8px"
  full: "9999px"
spacing:
  "1": "4px"
  "3": "12px"
  "3.5": "14px"
  "5": "20px"
  "9": "36px"
  "12": "48px"
  "14": "56px"
  "20": "80px"
components:
  button-solid:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 20px"
  button-solid-hover:
    backgroundColor: "{colors.shell-deep}"
  button-line:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.shell}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 20px"
  button-line-hover:
    backgroundColor: "{colors.empty}"
  try-step:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.shell}"
    rounded: "{rounded.control}"
    height: "44px"
    width: "84px"
  try-step-added:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.surface}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 14px"
  points-badge:
    rounded: "{rounded.badge}"
    padding: "6px"
  switch-option:
    textColor: "{colors.shell}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 16px"
  switch-option-selected:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.surface}"
  notice:
    backgroundColor: "{colors.empty}"
    rounded: "{rounded.md}"
    padding: "32px 24px"
  score-strip:
    backgroundColor: "{colors.empty}"
    rounded: "{rounded.md}"
    height: "92px"
---

# Design System: EOI Tracker

## Overview

**Creative North Star: "The Engraved Strip"**

A score is a strip of coloured, engraved segments that can be lengthened. The page is built around that strip: a very large number, what it is made of, where past lowest invited scores fell, and steps that would add to it. It is a working tool, so everything around the strip is flat rows, hairlines and plain words.

The colour comes from Australian polymer banknotes: a plum shell, white and pale lilac behind the content, and one saturated hue for each points factor. The banknote reference stops at colour and fine line work. There are no currency symbols, portraits or note layouts.

It refuses the usual dashboard of a form beside a score card. Content sits in full-width bands and ruled lists instead of cards.

**Key Characteristics:**

- One strip, drawn to scale, as the only decorated element.
- Seven factor hues, each used at full strength and always for the same factor.
- One typeface, set wide and heavy for headline figures.
- Flat surfaces separated by tone and 1px lines.
- One animation: strip segments changing width.

## Colors

A plum shell on pale lilac, with strong colour kept for the points factors.

### Primary

- **Plum shell** (`shell`, #43154f): the top bar, solid buttons, links, selected options and native checkboxes. It also marks a step that has been added.
- **Deep plum** (`shell-deep`, #2f0d38): solid-button hover and the old test bar.
- **Pale plum text** (`shell-text`, #e6d0ec): unselected text on the shell.
- **Note gold** (`gold`, #f0b417): the current-page marker and focus ring inside the top bar only.

### Points factors

Set in `tailwind.config.js` and mapped once in `src/lib/factors.ts`.

| Factor | Full strength | Text on the fill | As text on a light ground | Paler tint |
| --- | --- | --- | --- | --- |
| Age | #5a1f6b | white | same | #e3d5e7 |
| English | #2464b4 | white | same | #d3e0f1 |
| Work | #c23a1f | white | same | #f5d8d1 |
| Education | #187a4f | white | same | #cde5da |
| Extra | #f0b417 | `ink` | #855a00 | #fcecc4 |
| Partner | #b0378a | white | same | #f1d6e8 |
| Nomination | #0b7285 | white | same | #cbe2e7 |

Extra is the only factor with a second text tone. White on its gold is 1.87:1, so fills carry `ink` (9.22:1), and points shown as text use `extra-dark`.

### Neutral

- **Lilac ground** (`ground`, #f7f3f9): the page.
- **White** (`surface`, #ffffff): the score band, page headers and controls.
- **Empty lilac** (`empty`, #eee6f1): the unfilled part of the strip, notices, the footer, row hover and the subclass switch track.
- **Hairline** (`line`, #e2d5e7): 1px rules between rows and bands.
- **Control edge** (`edge`, #8f7499): input and outlined-button borders, link underlines and months with no invitations. Not for text.
- **Muted plum** (`muted`, #654a70): hints, notes, table headings and secondary values.
- **Ink** (`ink`, #2a1033): main text, cutoff bars and the strip's marker and range bar.
- **Error red** (`error`, #b3261e): failures and the not-eligible message.

### Named Rules

**The One Hue Rule.** Each points factor has one hue, and that hue stands for it everywhere: strip segment, legend swatch, points beside an answer, and step badge. Take fills and text colours from `factorFill` and `factorText`. Never choose a factor colour locally or give a factor hue a new meaning.

**The Pale Means Not Yet Rule.** On both strips, full strength is what the person has now. The paler tint of the same hue is points not in the score yet: steps being tried, or an unknown state group. Tints appear only in the strips and the legend.

**The Neutral Evidence Rule.** Past cutoffs are drawn in ink, white and edge. They never borrow a factor hue.

## Typography

**Font:** Archivo, with sans-serif as the fallback. Self-hosted as a variable font with weights 400 to 800 and widths 75% to 125%. Figures are tabular across the whole app.

One family does every job. Width and weight separate the big figures from the text; there is no second face.

### Hierarchy

- **Figure** (800, 92px, line height 0.82, -0.03em, 118% wide): the current score. Below 768px it is `clamp(50px, 16.4vw, 64px)` so a range fits on one line.
- **Compact score** (800, 28px, line height 1, 118% wide): the score in the bar that appears after the main one scrolls away.
- **Page title** (800, 36px on a 40px line, -0.02em, 112% wide): the heading on every page but the planner. Below 768px it is 30px on a 36px line.
- **Stat** (800, 30px, line height 1.25, 112% wide): a row of key figures.
- **Section title** (700, 22px): headings within a page. Normal width.
- **Subsection title** (700, 18px): a group inside a section, and notice titles.
- **Row points** (800, 21px, line height 1.25): the points at the end of an answer. Scores in tables use the same weight at 18px.
- **Body** (400, 16px, line height 1.5): default text. Paragraphs use 1.625. The lines beside the score are 19px, or 17px below 768px, at 1.4.
- **Label** (600, 16px, line height 1.375): answer labels and names in lists.
- **Note** (400, 14px, line height 1.625): hints, sources and caveats, in muted plum.

Chart months are the smallest text: 11px, rising to 12px at 640px. Prose is held between 60 and 75 characters a line. Headings use balanced wrapping.

### Named Rules

**The Wide Figures Rule.** Extra width belongs to the wordmark, page titles, headline scores and stats. Section titles, labels, buttons and body text stay at normal width.

**The Sentence Case Rule.** Write labels, buttons and headings in sentence case. Nothing is set in capitals for style.

## Layout

Every page is a stack: plum top bar, white band, lilac content, footer. The planner's white band holds the score and strip. Other pages use it for the title and a short introduction.

- **Container:** 1440px at most, with 20px side gutters, or 48px from 768px. Bands run edge to edge; their content stays in the container.
- **Breakpoints:** Tailwind defaults of 640, 768, 1024 and 1280px. Cutoff bar numbers also step up at 360px.
- **Planner columns:** one column until 1024px. Then answers take the free width and steps take up to 460px, or a fixed 520px from 1280px. The gap is 56px across and 48px down.
- **Occupation detail:** from 1024px, the month table takes the free width and similar occupations take up to 380px.
- **Answer rows:** label, control and points in columns of 210px, free width and 64px where there is room (768 to 1023px, and from 1280px). Otherwise the control drops below its label and points.
- **Rhythm:** content starts 32 or 36px below the band on most pages, and 16px on About, whose sections add their own space. Answer rows have 10px of vertical padding and table rows 12 to 14px. The footer sits at least 80px below the content.

On one column the steps come after all the answers, so a "See what could add points" button sits directly under the strip.

Controls are 44px high, including pager buttons. Options inside a switch are 40px within a padded track.

## Elevation & Depth

Flat. Depth comes from tone: lilac ground, white bands and controls, then darker lilac for empty areas. A 1px hairline marks each edge.

### Shadow Vocabulary

- **Menu lift** (`0 12px 28px -8px rgb(42 16 51 / 0.35)`): the open occupation list, which covers the page below it.
- **Marker halo** (`0 0 0 1.5px #fff`): a white edge that keeps the strip's marker visible over any segment.

### Named Rules

**The Flat Until Floating Rule.** A drop shadow means the element is covering other content. Bands, rows, notices and buttons have none. The compact score bar uses a hairline.

## Shapes

Corners are small and close in size.

- **2px** (`sm`): legend swatches.
- **3px** (`bar`): the top corners of cutoff bars. Their feet are square.
- **5px** (`badge`): step badges.
- **6px** (`md`): the score strip, notices and options inside switches.
- **7px** (`control`): buttons, inputs and the occupation list.
- **8px** (`lg`): the outer track of a switch.
- **Full** (`full`): the 12-month range bar only.

Control borders are 1.5px in `edge`. Rules are 1px in `line`. Icons are 2px line drawings with round ends on a 24px grid, in the current text colour. They live in `src/components/Icon.tsx`.

## Components

### Buttons

Plain, firm and one height.

- **Shape:** 44px high, 20px side padding, 7px corners, bold text.
- **Solid:** white on plum shell, turning deep plum on hover. For the main action.
- **Outlined:** plum text on white with a 1.5px edge. On hover the border turns plum and the fill turns empty lilac.
- **Try step:** 84px wide. "Try it" looks outlined; "Added" is solid plum. It reports its pressed state to screen readers.
- **Disabled:** 60% opacity and a not-allowed cursor.
- **Focus:** a 3px outline, offset 2px, shared by every control. It is blue (#2464b4) on light surfaces and gold in the top bar.

### Links

Plum, semibold, with a 1px underline in `edge` set 4px below the text. On hover the underline turns plum and thickens to 2px. In tables and lists the whole row is the link: it turns empty lilac and the name is underlined.

### Fields

- **Style:** 44px high, white, 1.5px edge border, 7px corners, 14px side padding, 16px text. Placeholders are muted plum.
- **Hover:** the border turns plum. Disabled fields match disabled buttons.
- **Select:** the same box with a drawn chevron.
- **Checkbox:** native, 20px, tinted plum. The label is part of the target.
- **Occupation search:** a field with a list below it. The active option has an empty-lilac fill.
- **Error:** a semibold red sentence near the submit button, announced as an alert. Fields have no red border state.

### Navigation

- **Top bar:** at least 64px high, white semibold text for the current page and pale plum for the rest. From 1024px the current page has a 4px gold line along the bottom. Below that, links sit behind a Menu button and the current one has a 3px gold underline.
- **Old test bar:** a deep-plum band under the top bar on every `/old` page. It names the old test and who it applies to, and links its three pages. The current one is white with plum text. Main navigation shows "Old test" as current.
- **Subclass switch:** an empty-lilac track with a plum selected option.

### Answer rows

A ruled list, not a card: semibold label, control, and points in the factor's hue. Optional extras are checkbox rows. Their points are muted at 0 and `extra-dark` when counted.

### Step badges

At least 56px wide, 5px corners, 17px bold text on the factor's full-strength fill. Shows the change with its sign, such as +10 or −5.

### Score strip

The signature component (`src/components/ScoreStrip.tsx`).

- **Track:** 92px high, or 72px below 768px, with 6px corners and an empty-lilac fill.
- **Scale:** the full width is 130 points under the old test and 180 under the new one. It grows only if the total is higher. Segment widths are true to scale.
- **Order:** age, English, work, education, extra, partner, nomination. Pale segments follow in the same order.
- **Engraving:** `public/engraving.svg`, a woven band of 0.9px lines, used as a mask in the segment's text colour at 42% opacity. On pale segments the lines take the factor's text colour. The pattern fills the strip's height and repeats sideways.
- **Labels:** points at the top left, factor name at the bottom left. A soft patch of the segment's own fill (4px blur) clears the engraving behind them. A label that does not fit is left out, never squeezed, and a full legend appears below.
- **Marker:** a 3px ink line with a white halo and a bold label above. Under the old test it shows the latest cutoff for the chosen occupation. Otherwise it shows "Minimum: 65".
- **Range:** a 6px ink bar below the strip for the lowest and highest cutoffs of the last 12 months, explained in words.
- **Screen readers:** the drawing is hidden and the legend is always read.

### Compact score bar

Fixed to the top once the main score scrolls away. It shows the score, or the plan total when steps are added, and a 16px strip with the same full-strength and paler segments but no engraving or labels. It is hidden from screen readers because it repeats the main score.

### Cutoff bars

Lowest invited score each month (`src/components/CutoffBars.tsx`).

- **Bars:** 130px on the planner and 220px on an occupation page for a score at the top of the scale, which runs from 0 to at least 115. Gaps are 4px.
- **Numbers:** from 640px the score is 14px bold inside the top of the bar, white on a filled bar and ink on an outlined one. Below 640px it sits above the bar in ink, because phone bars are narrower than a three-digit score. There it is 12px, or 11px below 360px, and the chart has 20px of space on top for it.
- **Filled ink:** the person's score is at or above that month's cutoff. White with a 2px ink outline: that month was above their score. The example answers are never compared: the person must change one first. With no score to compare, every bar is filled and the legend drops both entries.
- **No invitations:** a 3px line in `edge`, never an empty gap.
- **Fit:** a year always fits. Longer histories scroll sideways when they run out of room, with the newest month in view first.

### Tables

No outer border. Headings are 14px semibold; the sorted column turns ink and gains an arrow. Scores are right-aligned at 18px, weight 800. ANZSCO codes move under the name below 768px. Missing results are written as "None" or "Not invited".

### Notices

An empty-lilac block with 6px corners for loading, empty and failed states. It says what happened in one bold line, then what to do, with an outlined button when there is an action.

### Motion

**The One Motion Rule.** Strip segments change width over 450ms with `cubic-bezier(0.16, 1, 0.3, 1)`. This covers the main strip, its labels and the compact strip. Nothing else moves, including hover states and page changes. When the person asks for reduced motion, the transition is off and the strip changes at once.

## Do's and Don'ts

### Do:

- **Do** take every factor colour from `src/lib/factors.ts` and `tailwind.config.js`, in both tests.
- **Do** keep the engraving inside the main score strip. It is the only place the pattern appears.
- **Do** keep the two tests apart. Filter rounds with `scoringForRound` before showing any cutoff, and say plainly that no rounds have used the new test until one has.
- **Do** call 65 a minimum. Say a score "meets" or is "below" it.
- **Do** put "Reaching a past score doesn't guarantee an invitation" with any chart that compares a score with past cutoffs.
- **Do** drop the score comparison when the person would be 45 or older when invited, and say why.
- **Do** back up colour with words or numbers: factor names in the legend, signs on badges, scores on or above bars.
- **Do** turn the strip's transition off under `prefers-reduced-motion: reduce`.

### Don't:

- **Don't** use a factor hue for decoration, status or another factor.
- **Don't** put engraving on headers, buttons, bars, notices, backgrounds or the compact strip.
- **Don't** show an old-test cutoff, marker, range or chart beside a new-test score.
- **Don't** present 65, or a past cutoff, as a promise, a pass or a likely invitation.
- **Don't** add currency symbols, portraits or banknote layouts.
- **Don't** wrap the score or the answers in cards. Use bands and ruled rows.
- **Don't** add a second animation, such as hover movement, fades or counting numbers.
- **Don't** draw a month without invitations as a score.
- **Don't** squeeze a three-digit score inside a phone-width bar.
- **Don't** invent user numbers, endorsements or success rates.
