# Pavornprat Mokarat — Portfolio

[Visit the portfolio](https://araxis07.github.io/). The static site is built with HTML, CSS, and JavaScript and published by GitHub Pages from the root of `main`.

The first screen brings together the developer's role, location, projects, email and resume. **Overworld** opens the landscape selector at the bottom right of the scene. Select the volcanic Nether or The End, or use Night sky in the meadow. **View landscape** hides the text temporarily. Press Escape or use Exit landscape to return.

All three voxel landscapes are local assets. The End uses an original black dragon rendered from articulated blocks and animated wing joints in `worlds.js`. The selected world, sky and pause setting are local preferences. Effects pause off screen and in case studies and respect reduced motion.

The display and body fonts are [Jersey 10](assets/jersey-10-OFL.txt) and [DM Sans](assets/dm-sans-OFL.txt), both served locally. The Mount Fuji photograph is from [Sakura Trails](https://github.com/araxis07/Japan-sakura-trails/blob/4ef27d98fb47c360da07c7b60d62eef968be276f/public/images/mount-fuji.jpg). The local Siam Lux WebP images reproduce the project's [reservation and gift-card screenshots](https://github.com/araxis07/Siam-Luxe/tree/6d3f1790f73f37b62c1a408d1541d3bc991419e1/tests/e2e/visual-smoke.spec.ts-snapshots). Roam America uses the original local screenshots. Japan Travel uses the Thai homepage, English arrival guide, and itinerary tools from its [Playwright snapshots](https://github.com/araxis07/Website-Japan/tree/bea9a53e70d3e4b42eecb9d4542c53958979cf24/tests/visual.spec.ts-snapshots). The Siam Lux preview shows the checkout UI with test data.

## Navigation

Each case study has a stable URL fragment: `#case-study-siam`, `#case-study-ai`, `#case-study-nexus`, `#case-study-finance`, `#case-study-sakura`, `#case-study-usa`, and `#case-study-japan-travel`. The site supports direct entry, Back/Forward, keyboard dismissal, and an inline fallback without JavaScript.

[Explore the map](https://araxis07.github.io/#system-map) to open any of the seven projects from a landmark or use List view. Keyboard, touch and pointer controls all lead to the same case studies. Switch between day and night in the meadow. Landscape motion pauses off screen and when a dialog is open.

The project index has three large previews and four short entries on desktop. All seven use the same compact layout on phones. Open the project link for the case study or **Code** for the repository. Technical details and build notes live in each case study. The **GitHub activity** chart expands on demand.

**Print / Save PDF** in the footer creates a two-page A4 summary with all seven projects. Previously shared `?view=professional` and `?view=explore` links open the same content as the home page.

## Source material

The case studies link to code or test files at the project revisions used for review. Images in `assets/cases` are WebP captures from local builds, individual project components or project test tools. AI Knowledge Base uses sample documents and a sample answer. The Siam Lux cart, checkout and empty admin views use local test state. Finance Dashboard uses example transactions and simulates file import. The Nexus Tech terminal and dashboard use seeded runs. Travel examples show sample routes. The Kyoto map credits [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Captions identify the scope of each example.

## Maintenance

- Run `python3 -m http.server 8000` at the repository root for local review.
- Edit `data/system-map.json` and run `python3 scripts/system_map.py` to rebuild the native project index in `index.html`. The canvas in `atlas.js` uses those entries for labels and links. Keep the entries in sync with the [profile data](https://github.com/araxis07/araxis07/blob/main/data/system-map.json).
- Check map and text navigation, direct case links, Back and Escape, phone layout, reduced motion and the A4 print preview after changing project content.

## GitHub data

The chart loads the [public summary](https://github.com/araxis07/araxis07/blob/main/data/public-summary.json) as the visitor approaches the section. It keeps the bundled, dated snapshot when offline or if validation fails. Each repository contributes once under its primary language. See [data sources and counting rules](https://github.com/araxis07/araxis07/blob/main/docs/telemetry.md).
