# Beyond the Code

Karthik Goud’s portfolio is a semantic HTML site with a progressively loaded Three.js scene. The project archive, education records, contact links and résumé are available in the initial document.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

`npm run build` generates the static site in `dist/`. Use `npm run preview` to inspect that build.

## The sculpture and the scroll journey

The recursive fold is generated from a closed curve with a twisting rectangular cross-section. Closely spaced silver laminations and a group of copper edges make its structure visible as the camera turns. A locally generated reflection map lights the metal. The local Geist font, a serif italic, warm paper and charcoal carry the same visual identity into the project archive.

| Landmark | Camera and form |
| --- | --- |
| Opening | A radial wire trace leads the assembly of the closed fold beside the name. |
| About | The camera lifts, the fold opens and the gap between laminations grows. |
| Projects | The camera moves toward the rim as the paper-colored project archive enters. |
| Skills | The separated layers turn nearly edge-on behind the interactive skill groups. |
| Education and milestones | The camera pulls back and changes sides as the timeline enters. |
| Leadership and contact | The layers close and the sculpture settles beside the contact details. |

The section positions in `scripts/motion.js` drive one reversible GSAP timeline. That module connects Lenis to ScrollTrigger and advances the renderer on the same ticker. A resize or an expanded case study updates the landmarks. Phone layouts have separate framing endpoints. The scene, geometry, morph targets, lights and reusable particle buffers live in `scripts/fold-world.js`.

Visitors can drag the sculpture, use its arrow keys, reset its rotation with Home, or pause its ambient motion. The first visit tracks font readiness, module loading and the first render. Returning visitors skip the wire entrance. Reduced motion, data-saving preferences, context loss and blocked WebGL all have a local poster. Sustained slow rendering switches to a scroll-positioned still with an explicit control to restore live 3D.

## Project imagery

SentinelAI and DocuMerge use captures from their linked public applications. NeoGarden’s editor and the Aqua Insights photo-analysis screen come from their respective project repositories. EnergyMap and Banking System retain the existing portfolio illustrations. The sculpture poster and social image come from the portfolio’s own render. The downloadable résumé is the supplied `Karthik_Goud_Resume_With_Links.pdf`.

## Verify

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

The browser suite launches the production preview on port 4282 and writes viewport captures to `test-results/`. It checks navigation, project filtering, case studies, skill selection, keyboard inspection, email copying, the résumé file, fallback rendering and access with JavaScript disabled. The frame-pacing test reports the renderer, active quality mode, median and 95th-percentile frame interval for its scroll sample.

### Verification on 11 December 2026

The production build, lint and JavaScript type checks passed. Seven Chromium tests passed, including layouts at 1440 × 900, 768 × 1024 and 390 × 844. The local desktop browser used SwiftShader software rendering. After switching to the adaptive still, its 79-frame scroll sample measured 16.7 ms median and 16.8 ms at the 95th percentile. Hardware-accelerated WebGL frame pacing remains unmeasured. The deferred Three.js bundle is approximately 133 kB gzipped.

