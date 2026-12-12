# Beyond the Horizon

Karthik Goud’s developer portfolio has two entry points. [Cinematic mode](http://localhost:3000/) follows a single WebGL scene from orbital sunrise through ten project worlds. [Quick Explore](http://localhost:3000/explore) presents the full professional record in HTML without loading the 3D renderer. Both use the same project URLs, résumé and contact details.

![Karthik Goud above the planetary horizon](public/preview.jpg)

## Run locally

Use Node.js 22.19 or newer and npm. These commands work on Windows, macOS and Linux. In a PowerShell session that restricts npm.ps1, invoke npm.cmd and npx.cmd.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Use `npm install` when changing dependencies and keep the resulting package-lock.json with the changes.

## Production

```sh
npm run lint
npm run typecheck
npm run build
npm run start
```

The App Router prerenders the home page, Quick Explore, every configured project and the metadata routes. Run the Next.js server from the project root after a successful build. The old Vite dist directory is obsolete.

### Vercel

1. Import this repository into Vercel with the project root set to the directory containing package.json.
2. Choose Next.js and a supported Node version. Clear any old Vite framework or dist output overrides. Leave the output directory at its framework default. The build command is `npm run build`.
3. For a custom domain set the optional `SITE_URL` to the absolute HTTPS origin before building. Otherwise the app reads `VERCEL_PROJECT_PRODUCTION_URL` or falls back to the prior portfolio’s canonical domain. See [the URL helper](src/lib/site.ts).
4. On a preview deployment, check `/explore`, a direct case-study URL, `/robots.txt`, `/sitemap.xml`, `/preview.jpg` and the PDF download. Promote that preview when ready.

No API key, database, submission service or paid asset host is required. Email opens the visitor’s mail client. Copy uses the Clipboard API on HTTPS or localhost and offers a manual alternative if denied.

## Architecture

| Path | Responsibility |
| --- | --- |
| `src/app` | Server-rendered chapters, metadata, structured data, responsive CSS and error pages |
| `src/app/explore` | Lightweight reading view with education, achievements and campus roles |
| `src/app/projects/[slug]` | Static case studies, architecture flows, screenshots, source and demo links |
| `src/data` | Typed personal details, education, milestones, projects and skill groups |
| `src/components` | Navigation, accessible project strip, constellation, contact and laboratory |
| `src/experience` | Asset readiness, fallback, scroll conductor, camera, materials, GLSL and the R3F canvas |
| `src/lib` | Zustand experience state, mutable per-frame inputs and URL configuration |
| `public` | Local textures, authentic project captures, social image, font notices and résumé |
| `tests` and `scripts` | Playwright journeys, viewport capture and performance measurements |
| `docs` | [Scene plan](docs/world.md), [image prompts](docs/artwork.md) and [verification](docs/verification.md) |

Next.js 16, React 19 and strict TypeScript provide the application shell. Tailwind CSS 4 and authored styles handle layout. Three.js, React Three Fiber 9 and Drei render the shared WebGL 2 scene. GSAP advances Lenis and the manually stepped renderer. ScrollTrigger handles typography. Native page scroll drives the reversible Catmull–Rom camera path and quaternion interpolation. Motion animates the sorting bars independently. Lucide supplies interface icons.

### Interaction and accessibility

Use the header or chapter rail to jump to a section. Tab reaches every planet, including planets outside the visible strip. Use the arrows or swipe the strip to browse. Choose a planet to open its case study. The back link returns to the originating list or galaxy. Choose a skill group and then a technology to see related work. The full list is also available as text.

The lab loads on demand. Run, pause, step or shuffle bubble sort. The terminal accepts `help`, `about`, `education`, `projects`, `skills`, `github`, `resume` and `clear`. It only looks up local portfolio data. Escape closes dialogs and restores focus.

## Graphics

The graphics menu offers Auto, Eco, Balanced, High and Ultra plus a motion pause. The preference is saved under `horizon-quality` when browser storage is available. Auto considers input type, viewport and concurrency, then samples frame time in 60-frame windows. It steps down after sustained slow frames and requires 16 stable windows to increase fidelity. Explicit presets bypass automatic changes.

| Preset | Earth map width | Maximum DPR | Pixel budget | Star vertices |
| --- | ---: | ---: | ---: | ---: |
| Eco | 1,024 | 0.75 | 1.1 M | 1,800 |
| Balanced | 2,048 | 1 | 2.6 M | 4,300 |
| High | 2,048 | 1.45 | 4.6 M | 7,800 |
| Ultra | 4,096 | 2 | 8 M | 11,500 |

The hero uses a locally generated sunrise plate with an independently rotating spherical cloud shader and parallax stars. A separate spatial globe represents the origin. Instanced asteroids, orbital rings and a station share the canvas. The crossing shader approximates lensing with a distorted star map, turbulent disk and central occlusion. Glow is local to materials to avoid full-frame postprocessing. The skill map uses 3D CSS positioning, SVG connections and HTML buttons. The loader tracks fonts and image decoding and has a timeout. The story also works with reduced motion, a missing texture or a lost WebGL context. Quick Explore is the simplest path on a low-powered device.

## Updating content

- Update `src/data/portfolio.ts` for identity, education, achievements, leadership, contacts and the dated timeline. Update metadata in `src/app/layout.tsx` and `src/app/page.tsx` when changing the site owner. Replace `public/Karthik-Goud-Resume.pdf` to publish a new résumé.
- Add a unique URL-safe slug and a complete `Project` record in `src/data/projects.ts`. Pick a supported surface and tint. Include a verified repository, a short flow in `path` and only working demo URLs. Place an authentic capture under `public/images` and set `image` to its filename and description. Omit optional properties when unavailable.
- Both project lists, the static route, sitemap, related links and terminal read this configuration. Use consistent stack names in `src/data/skills.ts` for matching. The star layout currently supports eight skills per group. Extend the coordinate list for larger groups.
- Keep one entry per original repository and credit team contributions and existing environments. When changing the selection, update the expected repository list in `tests/portfolio.spec.ts`. Check the direct URL and the return link from each view. The redirects in `next.config.ts` preserve bookmarks for retired entries.

## Testing and measurement

```sh
npx playwright install chromium firefox webkit
npm run build
npm run test:e2e
```

The suite starts its own production server on 127.0.0.1 port 4283 and writes to test-results. Use `npm run test:e2e -- --project=chromium` for one engine. On Linux, install Playwright’s browser system dependencies if required. To repeat the screenshot and timing passes, run `npm run start -- --hostname 127.0.0.1 --port 4282` and use a second terminal.

```sh
node scripts/capture.mjs
node scripts/profile.mjs
```

The scripts accept a `PORTFOLIO_URL` override. Capture saves images and an error report under .local-qa/evidence. Profiling logs the renderer, transferred bytes, LCP, CLS, sample input timings, frame intervals and post-GC heap over three forward and reverse passes. For Lighthouse use the mobile navigation preset on both entry points with a fresh browser profile. See [the measurements and caveats](docs/verification.md).

## Assets and attribution

- The supplied résumé and original project captures belong to their respective authors. DocuMerge and SentinelAI screenshots came from the prior portfolio’s live-app captures. NeoGarden Enhanced and Aqua Insights use the existing repository captures. VisionForge uses the [upstream workspace screenshot](https://github.com/karthikgoud24/visionforge-ai/tree/main/docs/screenshots) under its [MIT license](public/licenses/visionforge.txt).
- The [academic notes](https://github.com/karthikgoud24/visionforge-ai/blob/main/legacy/README.md) and original script inform the RAG Agent section of VisionForge AI. The original media has uncertain redistribution rights and stays out of the site.
- [TaskPilot](https://github.com/karthikgoud24/Taskpilot), the [RISC-V simulator](https://github.com/karthikgoud24/riscv-pipeline-simulator-cache-virtualmemory), [chess agents](https://github.com/karthikgoud24/Chess-using-AlphaBeta-SSSstar-agent/blob/main/README_AI.md), [Tetris agent](https://github.com/karthikgoud24/Tetris-Using-Expectimax-agent/blob/master/agent.py) and Banking System use written case studies and data flows. The agents run on gym-chess and gym-simpletetris respectively.
- Earth terrain uses [NASA Earth Observatory’s July Blue Marble Next Generation map](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/), downsampled and encoded locally. Credit NASA Earth Observatory, Reto Stöckli and the Blue Marble team. See [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). Clouds and night lights are artistic simulations.
- The original sky and sunrise were created for this project with built-in image generation. The [prompts and filenames](docs/artwork.md) distinguish them from project evidence. The orbital mark and shaders were authored for the portfolio. No audio plays.
- Geist, Space Grotesk and JetBrains Mono use the SIL Open Font License. Their license notices are in [public/licenses](public/licenses). Dependencies retain their own licenses.
