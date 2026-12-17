# AI-driven SDLC with eval-driven delivery

A 40-minute Slidev deck for developers, with some project managers in the audience. It teaches one loop on GitHub: **Measure → Gate → Grade → Improve → Ship**. Every step is shown on this repository, [MSFT-TKENDRICK/GitHub-ADLC](https://github.com/MSFT-TKENDRICK/GitHub-ADLC), with GitHub Copilot Evals and Vally.

Live deck: <https://msft-tkendrick.github.io/GitHub-ADLC/deck/>. `.github/workflows/deck.yml` publishes it to GitHub Pages when `deck/` changes on `main`.

## Run it

```powershell
cd deck
npm install
npm run dev                 # http://localhost:3030
npm run build               # static deck in dist/ (relative base, so it also runs as a canvas)
npm run serve               # serve dist/ with HTTP Range support (needed for video seeking)
```

Canvas (optional; runs inside the GitHub Copilot app, which provides its SDK): `canvas/extension.mjs` is the source of the installed canvas server. Copy it and `dist/` to `~/.copilot/extensions/adlc-deck/`, reload extensions, then run `node tools/test-interactions.mjs <canvas url>`. The server must answer byte ranges with `206` and `video/mp4`; without them the recordings can't seek, so pins, arrows and the clicker all stay on step 1.

Presenting: the clicker (→ / ←) steps through each slide's states. On a recording, each click plays one chapter and holds on its last frame. Space plays the whole clip, and dragging the playhead snaps between chapter pins. Speaker notes have the talk track and timings.

## Export to PowerPoint

For people who can't run the deck: `?export` in the URL renders each slide in its fullest state, with each recording's steps listed beside a still and citations as plain links. The live deck never sets it.

```powershell
npm run build; npm run serve   # in one terminal
npm run export:frames          # exports/frames: one PNG per slide state, plus manifest.json
npm run export:pptx            # needs python-pptx
```

Each PowerPoint slide is the rendered image, with the real recording embedded on demo slides and a bookmark per step on its playback bar. Every citation and source gets a link, each slide gets a title and alt text, and the notes are the talk track with presenter cues removed. Frontmatter `exportClicks` picks the state to render: `0` for a spotlight build, whose click 0 is all lit, or `[0, 1]` for a two-state toggle, one slide per state. The capture fails if a step list or the sources list overflows, or if the sources slide and the slides' citations disagree.

## Checks

| Command | What it proves |
| --- | --- |
| `npm run check` | Every `<Cite>` resolves to a dated source (`data/claims.mjs`). Every `<Recording>` is a disclosed capture of this repository, made in the Copilot Evals panel or on public github.com pages and pinned to the commit it showed (`a24a5bf` for the eval clips). Its chapters are contiguous, its speed-ups are disclosed and its measured duration matches its manifest (`tools/check-repo-demos.mjs`; Git checks run in the repository the deck sits in, or `ADLC_DEMO_REPO`). Rendered components keep UI motion at 300 ms or less with no `ease-in`, `transition: all` or `scale(0)`, and every moving file has a reduced-motion fallback; longer entrances and explanatory draws must be named with a reason (`tools/check-motion.mjs`). |
| `npm run test:ui` (with `npm run serve` running), or `node tools/test-interactions.mjs <canvas url>` | Serving: every recording answers a byte range as `video/mp4` and is seekable to its end. Recording player behaviour: the clicker plays one chapter, Space plays and pauses, pins and Enter play a chapter, dragging snaps to pins, and arriving on a slide cues the frame without playing. Left/Right on the focused recording slider step chapters and hand off to the slide at either end. Stepper behaviour: arrow, Home/End and Space autoplay, plus snapped drag. Also covers the state toggle, the knowledge check, and that knowledge-check figures don't show the answer before the reveal. |
| `npm run check:live` | The repository chain the deck shows, checked live with `gh`: the eval file, suite, workflow and agent file at the pinned commit; the pull request; its Actions run, check and report; and the ruleset that makes the check required. |
| `node quality/content/audit.mjs http://127.0.0.1:43192/ <out-dir> .` | Content audit in 21 probes. The lenses are in `quality/content/*.json`. **Comprehension:** no opaque IDs, terms are defined before use, and figures are labelled real or illustration. **Economy:** word budget, visual share and edge clearance. **Demo:** a recording in every section, with provenance, motion and captions. **Flow:** an objective on the opening, statement → rationale → demo → check in each section, and the time budget. Results are written as Vally grade receipts. Install `@microsoft/vally-cli` from npm and set `VALLY_ENTRY` to its `dist/index.js` first. |

Each audit run writes to the folder you pass; `quality/content/runs/` is ignored.

## Recordings

`public/ide/<id>.mp4` are screen recordings of this repository, made with a Playwright screencast of headless Chromium: five on public github.com pages, signed out, and three in the GitHub Copilot Evals panel (Ship also shows github.com). Each comes with a `.json` manifest that records:

- the commit and the capture time;
- every source span, crop and speed change, and what the cut and the drawn-in pointer disclose;
- the recording's limits: for example, signed-out pages don't show job logs or the merge box, and each eval task ran once.

The raw captures in `.rec/` are not committed.
