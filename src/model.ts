export type Factor = { label: string; weight: number; ratings: number[] };
export type Decision = {
  question: string;
  choices: string[];
  factors: Factor[];
};
export const example: Decision = {
  question: "Which project should I build next?",
  choices: ["A field recorder", "A star tracker"],
  factors: [
    { label: "Learning value", weight: 5, ratings: [7, 10] },
    { label: "Affordability", weight: 3, ratings: [9, 6] },
    { label: "Time available", weight: 2, ratings: [8, 7] },
    { label: "Personal interest", weight: 4, ratings: [7, 9] },
  ],
};
export function blank(): Decision {
  return {
    question: "",
    choices: ["", ""],
    factors: [{ label: "", weight: 3, ratings: [5, 5] }],
  };
}
export function scores({ choices, factors }: Decision) {
  const total = factors.reduce((v, f) => v + f.weight, 0);
  return choices.map(
    (_, i) => factors.reduce((v, f) => v + f.ratings[i] * f.weight, 0) / total,
  );
}
export function rank(values: number[]) {
  return values
    .map((score, i) => ({ i, score }))
    .sort((a, b) => b.score - a.score);
}
export function choiceName(decision: Decision, i: number) {
  return decision.choices[i].trim() || "Option " + String.fromCharCode(65 + i);
}
export function summary(d: Decision) {
  const results = rank(scores(d));
  const delta = results[0].score - results[1].score;
  const rounded = delta.toFixed(2);
  if (!delta)
    return "The top scores are tied. Try a criterion that separates the options.";
  return (
    choiceName(d, results[0].i) +
    " leads by " +
    (rounded === "0.00" ? "less than 0.01" : rounded) +
    " out of 10."
  );
}
export function report(d: Decision) {
  const names = d.choices.map((_, i) => choiceName(d, i));
  return [
    d.question.trim() || "Untitled decision",
    "",
    summary(d),
    "",
    ...rank(scores(d)).map(
      (r, i) => `${i + 1}. ${names[r.i]} — ${r.score.toFixed(2)} / 10`,
    ),
    "",
    "Inputs",
    ...d.factors.map(
      (f, j) =>
        `${f.label || "Criterion " + (j + 1)} (weight ${f.weight}) — ${f.ratings.map((n, i) => names[i] + " " + n + "/10").join(", ")}`,
    ),
    "",
    "Weighted mean = sum of weight × rating divided by total weight. Higher is better.",
    "These values reflect your ratings and priorities. They are not probabilities.",
    "Decision Forge · Version 2",
  ].join("\n");
}
