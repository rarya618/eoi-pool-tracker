# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: people planning ahead for Australian skilled migration, months or years before they lodge. They are working out which points they can still gain and how the points test that starts on 1 July 2027 changes their plan.

Secondary (inferred, not confirmed): people who already hold an EOI and want to check recent cutoffs; migration agents looking up occupations.

## Product Purpose

A free tool that estimates a person's points for subclasses 189, 190 and 491 under either points test, and shows published SkillSelect invitation cutoffs by occupation and month. It succeeds when a planner leaves knowing their score, how it compares with past cutoffs for their occupation where that comparison is valid, and what could raise it.

## Positioning

It leads with the new points test. The old test's calculator, occupations and rounds are kept together in one section, where an old-test score sits beside real monthly cutoffs for the person's exact occupation. That section can be removed once the old test stops mattering, after 30 June 2027.

## Operating Context

Visited occasionally over a long period, on phones and laptops, alongside the Department of Home Affairs site. The date the visa application is lodged decides which test applies: old by 30 June 2027, new from 1 July 2027.

## Capabilities and Constraints

- Calculators for the old test (`src/lib/points.ts`) and new test (`src/lib/points2027.ts`). Scoring rules come from legislation and must not change for design reasons.
- Rounds and occupation history come from Firestore, read-only, one record per month and subclass. A cutoff is the lowest score among invited EOIs that month.
- Old-test cutoffs are never compared with new-test scores. There are no new-test rounds yet.
- Not yet published for the new test: which states are in which nomination group, and the priority skills occupation list.
- Accounts (email or Google) are hidden for now, because they store only a name and do nothing else yet.
- Existing URLs must keep working.

## Brand Commitments

None binding. The name, wording and account placement may all change. The current name is MigraPlan.

## Evidence on Hand

- Live Firestore data: 492 occupations, monthly rounds up to July 2026.
- No testimonials, user counts, endorsements or success rates exist. Do not invent them.

## Product Principles

- Lead with the person's own position, then the evidence around it.
- Never imply a score guarantees an invitation.
- Say plainly what is not yet known.
- Keep the two tests separate wherever numbers could be compared.

## Accessibility & Inclusion

No standard has been set. Many users read English as an additional language, so wording should be plain (inferred).
