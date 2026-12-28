// The points factors both tests share. Each has one colour, set in
// tailwind.config.js, that is used wherever the factor appears.
export type Factor = "age" | "english" | "work" | "education" | "extra" | "partner" | "nomination";

export const factorLabels: Record<Factor, string> = {
  age: "Age",
  english: "English",
  work: "Work",
  education: "Education",
  extra: "Extra",
  partner: "Partner",
  nomination: "Nomination",
};

export const factorOrder: Factor[] = ["age", "english", "work", "education", "extra", "partner", "nomination"];

/** Solid fill with text that stays readable on it. */
export const factorFill: Record<Factor, string> = {
  age: "bg-age text-white",
  english: "bg-english text-white",
  work: "bg-work text-white",
  education: "bg-education text-white",
  extra: "bg-extra text-ink",
  partner: "bg-partner text-white",
  nomination: "bg-nomination text-white",
};

/** The factor's colour as text on a light background. */
export const factorText: Record<Factor, string> = {
  age: "text-age",
  english: "text-english",
  work: "text-work",
  education: "text-education",
  extra: "text-extra-dark",
  partner: "text-partner",
  nomination: "text-nomination",
};

/** Paler fill for points that aren't in the score yet. */
export const factorTint: Record<Factor, string> = {
  age: "bg-[#e3d5e7]",
  english: "bg-[#d3e0f1]",
  work: "bg-[#f5d8d1]",
  education: "bg-[#cde5da]",
  extra: "bg-[#fcecc4]",
  partner: "bg-[#f1d6e8]",
  nomination: "bg-[#cbe2e7]",
};
