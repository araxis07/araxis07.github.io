# Pavornprat Mokarat — Portfolio

[Visit the portfolio](https://araxis07.github.io/). The static site is built with HTML, CSS, and JavaScript and published by GitHub Pages from the root of `main`.

The portfolio has three original voxel landscapes. Overworld features a meadow and waterfall, Nether a volcanic cavern, and The End a flying sky dragon. Use the block in the navigation bar or the three buttons below the introduction to switch worlds. The landscape button hides the page for a closer view. Click or tap the scene for an effect, then press Escape or use the close button to return. The animation control and selected world are remembered locally. The site respects reduced motion and pauses the canvas outside the viewport.

The display and body fonts are [Jersey 10](assets/jersey-10-OFL.txt) and [DM Sans](assets/dm-sans-OFL.txt), both served locally. The Mount Fuji photograph is from [Sakura Trails](https://github.com/araxis07/Japan-sakura-trails/blob/4ef27d98fb47c360da07c7b60d62eef968be276f/public/images/mount-fuji.jpg). The local Siam Luxe WebP images reproduce the project's [reservation and gift-card screenshots](https://github.com/araxis07/Siam-Luxe/tree/6d3f1790f73f37b62c1a408d1541d3bc991419e1/tests/e2e/visual-smoke.spec.ts-snapshots). Roam America uses the original local screenshots. Japan Travel uses the Thai homepage, English arrival guide, and itinerary tools from its [Playwright snapshots](https://github.com/araxis07/Website-Japan/tree/bea9a53e70d3e4b42eecb9d4542c53958979cf24/tests/visual.spec.ts-snapshots). Project illustrations are labeled separately from the product screens.

## Navigation

Each case study has a stable URL fragment: `#case-study-siam`, `#case-study-ai`, `#case-study-nexus`, `#case-study-finance`, `#case-study-sakura`, `#case-study-usa`, and `#case-study-japan-travel`. The site supports direct entry, Back/Forward, keyboard dismissal, and an inline fallback without JavaScript.

The System Map under Selected work groups the seven projects into four branches. Edit `data/system-map.json` and run `python3 scripts/system_map.py` to regenerate it. Linking to `#system-map` expands it.

## GitHub data

The chart uses the public [9 November 2026 snapshot](https://github.com/araxis07/araxis07/blob/af28b15ec89c831ae3993e51be75753ef0534b6a/data/github-stats.json). The bars count repositories by their primary language. The snapshot date is shown alongside the figures.
