# Flare Watch

**An independent monitor of the internet's biggest DDoS attacks, the botnets behind them and the shields that stop
them.** By Astra. Live at **https://findastra.github.io/cloudflaring/** once GitHub Pages is on.

- **The charts** (top of `index.html`): seven animated charts on record attacks, Cloudflare's capacity, the 2026
  shift from giants to swarms, the botnets, the shield wall and where the bots sit. Drawn with d3 from `data/monitor.js`.
- **The monitor** (`index.html`, below the charts): status board, a model of where attack sizes are heading against Cloudflare's
  capacity, the 2026 shift from giant attacks to swarms, botnet and shield cards, where attacks come from, a plain-words
  explainer, the analysis, and a path into the field.
- **The weekly digest** (`digest/`): every Thursday, what happened in DDoS attacks and botnets that week, with a link
  for every claim. Each edition is one file in `digest/editions/`.
- **The report** (`REPORT.md`): the full written analysis with sources.

Every number lives in `data/monitor.js` with a numbered source. Projections are extrapolations of Cloudflare's
published growth rates, not a forecast by Cloudflare or anyone else.

## How it stays current
A scheduled Claude task runs every Thursday morning (Boise time): it researches the week, writes the digest edition,
updates the numbers when a source publishes new ones, and commits to `main`. Rules for that run are in `AGENTS.md`.

## Not affiliated
Independent project. Not affiliated with, sponsored or endorsed by Cloudflare, Inc. or any company named here.
Cloudflare is a trademark of Cloudflare, Inc. Nothing here is investment advice.

Look: the Anthropic IPO guide's design system, recolored as a solar flare. Fonts: Anton, Bungee, Caveat, Space Mono
(SIL OFL). Built with Claude (Opus 5.5), 2026-12-03.
