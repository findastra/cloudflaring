# Rules for assistants working on Flare Watch

Flare Watch is Astra's independent monitor of record DDoS attacks, the botnets behind them and the shields that
stop them. It is a static site served by GitHub Pages from `main`; merging to `main` publishes it.
Started 2026-12-03 at Astra's request ("create a website that people can see that monitors Cloudflare... put a
weekly digest on there and use the Anthropic IPO style").

## Files
| File | What it is |
|---|---|
| `index.html` | The page. At the top, the charts (storm, records, spear vs shield, giants and swarms, botnets, shield wall, where the bots sit); below them, the monitor: status board, the model chart, giants vs swarms, botnets, shields, where attacks come from, Learn the basics, Can we stop them, The read, digest teaser, Get into it, sources. Static words live here; numbers come from the data file. |
| `data/monitor.js` | **Every number on the page** (`window.FLARE`): KPIs, record attacks, Cloudflare capacity, model rates, timeline, botnet and shield cards, source countries, and `SOURCES` (the numbered reference list), and `charts` (facts the charts need as plain numbers). `[n]` in any text points at `SOURCES[n]`. |
| `assets/flare.js` | Draws the page from the data file. Plain SVG charts, no libraries. |
| `assets/charts-host.js`, `assets/charts-calcs.js`, `assets/charts.js`, `assets/charts.css` | The charts at the top of the page. `charts-host.js` turns `data/monitor.js` into the rows each chart reads, `charts-calcs.js` works out the shares, multiples and projections, `charts.js` draws them with d3. No numbers live in these files. |
| `assets/d3.min.js` | d3 v7.9.2 (ISC license, `assets/d3-LICENSE.txt`). Only the charts use it. |
| `assets/flare.css` | The look: the Anthropic IPO guide's system (outlined Anton title, Bungee heads, Space Mono body, Caveat notes, numbered sections), recolored as a solar flare (ember black, orange, amber, red, one cool blue for defense). |
| `assets/fonts/` | Anton, Bungee, Caveat, Space Mono (SIL OFL), copied from findastra.github.io/anthropic-ipo. |
| `assets/photostar.svg`, `assets/claude-spark.png` | Astra's unified footer art. |
| `digest/index.html` | The weekly digest page. Draws the newest edition; `?edition=YYYYMMDD` draws an older one. |
| `digest/editions.js` | `window.DIGEST_EDITIONS`, the list of edition ids, **newest first**. Only listed ids load. |
| `digest/editions/digest-YYYYMMDD.js` | One edition (`window.FLARE_DIGEST`): `id`, `number`, `week`, `headline`, `intro[]`, `items[]` (`title`, `tag`, `short`, `text[]`, `why`, `links[]`). |
| `REPORT.md` | The full written analysis with sources. Update its "Model check" when the numbers change. |
| `notes/` | Q&A from the chats that started this project. |
| `preview.png` | Link preview (1200x630), a screenshot of the top of the page. |

## The weekly update (every Thursday)
1. Look back 7 days: Cloudflare's blog and Radar DDoS reports, plus DDoS, botnet and takedown news
   (BleepingComputer, KrebsOnSecurity, SecurityWeek, The Hacker News, Dark Reading, law-enforcement press releases).
2. Write `digest/editions/digest-YYYYMMDD.js` (YYYYMMDD = the run date) with 3 to 7 items, newest and most important
   first. Always end with a **Model check** item: has a bigger attack been disclosed, did a new Cloudflare report land,
   do the model's inputs change. Every item has at least one link. Put its id at the front of `digest/editions.js`.
   Number editions in order (01, 02, ...).
3. Update `data/monitor.js` only when a source gives a new number: a new record goes in `records`, `kpis` and `timeline`;
   a new quarterly report updates `latestReport`, `nextReport`, `kpis`, `giants`, `swarms`; a new capacity figure goes
   in `capacity` and, if the rate changes, `model.capacityRate`. Add every new source to `SOURCES` (append; never
   renumber). Change `asOf`, `updated` and `nextCheck` every run. `charts` copies some facts as plain numbers
   (quarterly figures, botnet sizes and attack commands, shield capacities): when one of those facts changes, change it
   there too. A new quarterly report replaces `charts.q3`, and the chart text in `index.html` that names the quarter.
4. If anything visible changed, bump every `?v=` in `index.html` and `digest/index.html` (date + letter).
5. Check the page in a browser at phone width: no console errors, no sideways scroll, footer on one line.
6. Commit to `main` with a message like `Weekly digest 2026-12-10`.

## Rules
- **Never invent a number.** Every figure needs a source in `SOURCES`. A computed figure says it is computed.
- Projections are extrapolations of Cloudflare's published rates, not forecasts. Keep that label wherever they appear.
- Independent, not affiliated: keep the disclaimer, never use Cloudflare's logo, cloud mark or artwork, and never
  write anything that reads as Cloudflare speaking.
- Name botnets, companies and agencies. Do not name private people tied to attacks unless a court or police
  statement names them; online handles from reporting are fine.
- Astra only: no legal name, address, employer or other personal details anywhere in this repo.
- Text goes in with `textContent`; the only marks are `**bold**`, `` `code` `` and `[n]`.
- Static, no build, no dependencies beyond what is in this repo.
- Astra's unified footer stays exactly as is (By Astra ✦ photostar ✦ Find Out More + GitHub icon) and always on one
  line, on every screen size.
- Plain words: short sentences, active voice, no hype, no investment advice.

Built with Claude (Claude Opus 5.5, `claude-opus-5-5`), 2026-12-03: the monitor, the model, the digest and the
weekly update.
Charts added at the top of the page with Claude, 2026-12-13, from the Flare charts dashboard Astra asked for.
