import { test } from "node:test";
import assert from "node:assert/strict";
import { scores, blank, example, rank, report, summary } from "../src/model.ts";

test("equal inputs produce a tie", () => {
  assert.deepEqual(scores(blank()), [5, 5]);
  assert.match(summary(blank()), /tied/);
});
test("importance affects the winner, even with a zero rating", () => {
  const d = blank();
  d.factors = [
    { label: "Budget", weight: 1, ratings: [0, 10] },
    { label: "Location", weight: 4, ratings: [10, 0] },
  ];
  assert.deepEqual(scores(d), [8, 2]);
  d.factors[0].weight = 5;
  assert.equal(rank(scores(d))[0].i, 1);
});
test("export retains assumptions and names", () => {
  const body = report(example);
  assert.ok(body.includes(example.question) && body.includes("8.43"));
  for (const factor of example.factors) assert.ok(body.includes(factor.label));
});
