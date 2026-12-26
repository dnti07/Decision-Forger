# Decision Forge · Why did that option win?

Open the [worked example](https://dnti07.github.io/resume/studio/forge.html). A field recorder and a star tracker compete on four criteria. Before looking at the animation, work out what changing the importance of affordability will do.

## The files behind the balance

| File | Read it for |
| --- | --- |
| [src/main.tsx](src/main.tsx#L5) | The launcher chooses the current studio or the earlier app using `?mode=classic`. It loads their styles separately. |
| [src/model.ts](src/model.ts#L1) | The data structure. A decision holds a question, option names and factors. Each factor has a label, a weight and one rating per option. |
| [src/Studio.tsx · update](src/Studio.tsx#L114-L137) | React holds the worksheet in state. An edit makes a copy, modifies it and refreshes the display. |
| [scores and rank](src/model.ts#L24-L34) | Compute a weighted average for every option and sort scores while retaining each original position. |
| [Balance](src/Studio.tsx#L20) | Select the leading pair and translate the gap into a limited tilt using `Math.atan`. |
| [Decision brief](src/Studio.tsx#L440) | Recalculate without each factor in turn to show the effect of a changed assumption. |
| [report](src/model.ts#L51) and [tests](tests/model.test.mjs) | Export ratings and weights with the results. Check ties, priority changes and exported evidence. |

## Work through the arithmetic

The core expression inside `scores` is this reduction.

```ts
factors.reduce((v, f) => v + f.ratings[i] * f.weight, 0) / total
```

`i` picks the option. `v` is the running sum, starting at zero. Each factor adds one weighted rating. Dividing once at the end puts the result back on the original ten-point scale.

| Factor | Weight | Recorder contribution | Tracker contribution |
| --- | ---: | ---: | ---: |
| Learning value | 5 | 7 × 5 = 35 | 10 × 5 = 50 |
| Affordability | 3 | 9 × 3 = 27 | 6 × 3 = 18 |
| Time available | 2 | 8 × 2 = 16 | 7 × 2 = 14 |
| Personal interest | 4 | 7 × 4 = 28 | 9 × 4 = 36 |
| Weighted sum | 14 | 106 | 118 |

The means are **7.57** and **8.43**. Removing learning value also removes its weight. The recorder now has 71/9, the tracker 68/9. The lead reverses. This is the most useful question in the brief. Does the decision depend heavily on one judgement?

```mermaid
flowchart TD
  A[Edit a rating] --> B[Recalculate weighted means]
  B --> C[Rank all options]
  C --> D[Draw the leading pair]
  C --> E[Write the report]
  A --> F[Leave one criterion out]
  F --> G[Compare alternative rankings]
```

## Keep the boundaries clear

[summary](src/model.ts#L38) distinguishes a true tie from a positive gap too small to show at two decimals. The input controls restrict weights to positive values. A future importer would need to check that the denominator is positive and every ratings array matches the number of options.

The worksheet works locally. The optional [analysis request](src/Studio.tsx#L138) uses [server.ts](server.ts) on a configured host. It has no role in calculating the means. A high score reflects the priorities someone entered. It cannot establish how likely an outcome is.

## Try the change

With Node.js 22.18+ or 24, run `npm ci`, `npm test` and `npm run dev` in this directory. Start from a blank worksheet with equal ratings. Confirm the tie, change one rating and export the report. If you add another scoring rule, write its tie and missing-input cases in [model.test.mjs](tests/model.test.mjs) before adjusting the drawing.
