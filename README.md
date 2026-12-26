# Decision Forge

**[How the code works](CODE_GUIDE.md)** · Calculate the sample scores and find the criterion that changes the winner.

**Version 2 · Weighted comparison** &nbsp; / &nbsp; [Try it in your browser](https://dnti07.github.io/resume/studio/forge.html) &nbsp; / &nbsp; [Version 1 · Original application](https://github.com/dnti07/Decision-Forger/tree/v1-original)

A worksheet for choosing between projects, plans or purchases. Start with the worked example, then build a comparison around your own priorities.

![Decision matrix with a copper balance comparing the weighted scores of two example projects](docs/preview.jpg)

## Read the balance

1. Name two to four alternatives. Add up to eight criteria.
2. Set each weight from 1 to 5. Give each choice a rating between 0 and 10. Higher always means a better fit. For cost, rate **affordability** so a more affordable option scores higher.
3. Open the decision brief to see how the ranking changes when each criterion is removed in turn. Export the plain-text worksheet before leaving.

The score equals the sum of each rating multiplied by its weight, divided by total weight. In the example, the recorder earns (7 × 5 + 9 × 3 + 8 × 2 + 7 × 4) ÷ 14 = 7.57. The higher score tips the balance down. The two highest options are shown, with ties resolved in entry order for the drawing. Scores reflect your assumptions. They do not measure the probability of success.

## Run locally

Use Node.js 22.18+ or 24 and the committed lockfile.

```sh
npm ci
npm run dev
```

Open [127.0.0.1:8723](http://127.0.0.1:8723/). Use `npm test` for the scoring and export tests, `npm run lint` for TypeScript checks and `npm run build` followed by `npm start` for the production build.

The worksheet lives in memory. For an optional second opinion, configure `GEMINI_API_KEY` in a local, ignored `.env` file and restart the server. The brief sends only the question and option names when requested. Model output is separate from the calculation. Avoid sensitive information and check the provider’s terms before use. The public browser edition runs locally without the AI service.

## Implementation

- [model.ts](src/model.ts) contains the weighted mean, ordering and report export.
- [Studio.tsx](src/Studio.tsx) renders the matrix, animated SVG instrument and sensitivity check.
- [server.ts](server.ts) keeps provider credentials on the server. Keep it on loopback. Public hosting needs access controls and rate limits.
- [Classic AI workspace](http://127.0.0.1:8723/?mode=classic) loads separately. Its AI-generated confidence estimates are independent of V2’s weighted scores.

By [Mohammad Hammad Faridi](https://github.com/dnti07) · [Software license](LICENSE) · [Font licenses](public/fonts)
