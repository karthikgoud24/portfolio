# Production verification

Tested on Windows with Node.js 22.19.0, npm 11.5.2 and the Next.js 16.5.1 production server. Measurements are from localhost. They exclude public network routing, Vercel caching and real visitors.

## Project and typography update

[Arrival](arrival.webp) · [Phone](phone.webp) · [Project galaxy](projects.webp) · [Crossing](crossing.webp)

![The project galaxy with four visible worlds](projects.webp)

The production build generated 17 static entries. Lint and type checking passed. Chromium, Firefox and WebKit passed 22 Playwright checks in total. The two skips cover the Chromium-only WebGL failure simulation on the other engines.

All twelve sitemap URLs returned HTTP 200. The ten case studies and the Quick Explore list matched the ten eligible public repositories. The gallery test cycles through all ten planets. Existing RAG Agent links open the relevant section of VisionForge AI, and the retired fork link opens the project list.

Chromium loaded all three typefaces. Across 320, 390, 768, 1366 and 1920 pixel viewport widths, the page had no horizontal overflow and the skill buttons had no overlapping hit areas. The narrowest layout is covered by a browser regression test.

## Earlier visual and performance baseline

The results below refer to the original eight-project build at `0c7c9ba`. The performance measurements have not been repeated for the ten-project update.

The Chromium capture pass produced 34 screenshots. I reviewed chapter framing, navigation, text, planet positions and overflow. The script reported zero horizontal overflows over one pixel, HTTP errors, console errors or uncaught exceptions.

| Viewport | Coverage |
| --- | --- |
| 390 × 844, 768 × 1024, 1366 × 768 | All seven destinations and the black hole |
| 1920 × 1080, 2560 × 1440, 3840 × 2160 | Arrival and the project galaxy |
| 844 × 390, 2560 × 1080 | Landscape phone and ultrawide arrival and projects |

A separate Chromium recording followed the entire route forward and back. An emulated touch trial scrolled the planet strip, tapped the last world and opened Banking System. Automated layout checks also covered a 320 × 640 viewport.

## Functional checks

- `npm install`, `npm run lint`, `npm run typecheck`, `npm run build` and `npm run start` passed. The build generated all 15 static entries.
- `npm run test:e2e` passed 19 tests across Chromium, Firefox and WebKit. Two were skipped because the deliberate missing-map and WebGL context-loss test uses a Chromium WebGL extension. The no-WebGL and JavaScript-disabled checks ran on all three engines. The in-app browser connection was unavailable, so testing used Playwright directly.
- Tests cover loading, keyboard navigation, Escape and focus return, chapter links, wheel input, reverse travel, project approach, history, refresh, all eight direct URLs, mobile navigation, resizing, motion preferences, graphics settings, skill links, sorting, terminal commands, Quick Explore, PDF download and contact links. Clipboard readback runs on Chromium. Mail uses a mailto link. No email was sent.
- The local server returned HTTP 200 for all ten public pages with Open Graph images, the icon, social image, PDF, robots file and ten-entry sitemap. An unknown project returned HTTP 404.
- I checked repository information and the deployed front pages for DocuMerge, NeoGarden Enhanced and SentinelAI. Those three demos returned HTTP 200 with matching titles. This checks reachability only. LinkedIn and LeetCode challenged automated access, so the profile URLs were kept from the existing portfolio.
- There were no unexpected application errors in the test suite. The missing-map test deliberately interrupts the texture request to exercise recovery. Development diagnostics included a Three.js clock deprecation warning and software renderer readback warnings.

At 1366 × 768, Eco kept the drawing buffer at 1024 × 576 across arrival, origin, galaxy, black hole and skills. Balanced held 1366 × 768. The Chromium regression test also checks the Eco pixel budget at 390 × 844 and after resizing to 1920 × 1080.

## Mobile Lighthouse

Lighthouse 13.8.0 in Chromium with simulated mobile throttling. The home audit exercised the lightweight graphics fallback. These scores describe first-page load in that configuration. They cannot establish WebGL throughput.

| Route | Performance | Accessibility | SEO | LCP | CLS | Total blocking time | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| / | 99 | 100 | 100 | 2.03 s | 0.00048 | 37 ms | 467,208 B |
| /explore | 100 | 100 | 100 | 0.76 s | 0 | 48 ms | 240,265 B |

## Desktop with active WebGL

Playwright Chromium at 1366 × 768 used ANGLE Vulkan and SwiftShader software rendering. The home route used Auto. The profiler sampled 180 animation-frame intervals per pass, scrolling the full page down and back three times. It forced JavaScript garbage collection after each pass. Frame timing includes browser work and may vary between runs.

| Route | LCP | CLS | Startup transfer | Mean FPS per pass | 95th percentile frame time | Post-GC JS heap |
| --- | ---: | ---: | ---: | --- | --- | --- |
| / | 640 ms | 0.00077 | 1,340,668 B | 31.2 / 32.3 / 44.6 | 83.3 / 66.6 / 33.4 ms | 13.50 / 13.97 / 14.07 MB |
| /explore | 112 ms | 0 | 239,207 B | 60.0 / 60.0 / 60.0 | 16.8 / 16.7 / 16.7 ms | 3.77 / 3.77 / 3.78 MB |

The median frame intervals on the home route were 33.2, 33.3 and 16.7 ms, and 16.7 ms on each Quick Explore pass. Opening and dismissing graphics settings produced event-duration samples of 88–112 ms. The Quick Explore project link produced 16 ms samples at the observer’s reporting floor. These limited interaction samples cannot establish field INP. The startup observer recorded three long tasks of 71, 91 and 91 ms on the home route and none in Quick Explore.

In a separate run that overlapped local screenshot processing, the cinematic passes measured 19.2, 32.7 and 32.2 FPS with event samples of 176–200 ms. Quick Explore held 60 FPS. CPU load matters on a software renderer.

The cinematic route fell short of 60 FPS in software. Physical GPU and mobile hardware performance, sustained GPU memory use, field INP and a full manual WCAG 2.2 AA audit remain unverified. The three heap samples are a short diagnostic only. Repeat the [capture and profiling steps](../README.md#testing-and-measurement) on target devices before making device-specific performance claims.
