# 02 — Frontend Specification

## Files
- [index.html](file:///Users/pols/Desktop/TestDistance/index.html) — Page layout, layered aquarium viewport, top-right score chart, bottom control/reset bar, and rare-catch modal.
- [styles.css](file:///Users/pols/Desktop/TestDistance/styles.css) — 2000s beveled window chrome (`.win-panel`, `.win-titlebar`), tiled aqua starry background, retro LCD counter, and responsive layout.
- [app.js](file:///Users/pols/Desktop/TestDistance/app.js) — Fish animation, cat paw movement, AABB collision detection, score tracking, and Web Serial communication.

## Visual Aesthetic (2000s Web)
- Classic beveled gray panels (`#d4d0c8`, `3px outset #ffffff`) with blue gradient title bars.
- Scrolling `<marquee>` instruction banner at the top.
- Green-on-black LCD hit counter (`#total-score`) and beveled retro buttons (`.retro-btn`).

## Layered LED Aquarium (`#tank-viewport`)
The tank is framed inside a light-blue viewport (`.tank-viewport`) with `.aquarium-stage-inner` preserving the exact `3412 / 2697` aspect ratio of the background and LED overlay:
1. **Bottom Layer (`z-index: 1`):** `Images/background.png`
2. **Middle Layer (`z-index: 2`):**
   - `#fish-layer`: Animated fish constrained to `TANK_BOUNDS` (`minX: 2%`, `maxX: 98%`, `minY: 16%`, `maxY: 46%`) with horizontal flipping (`scaleX`) and vertical sinusoidal bobbing.
3. **LED Display Layer (`z-index: 4`, `pointer-events: none`):** `Images/led%20display.png`
4. **Top Layer (`z-index: 5`):**
   - `#cat-paw` (`Images/paw.png`): Fixed on the right (`right: 14%`), sliding vertically between `top: -32%` (resting at top) and `top: 32%` (reaching down into the tank) **in front of** the LED display.

## Fish Roster
- **Normal Fish (`NORMAL_FISH_TYPES`):** `nemo.PNG`, `bannerfish.PNG`, `yellowfish.PNG`, `pinkfish.PNG`, `moorish%20idol.PNG`, `dory.PNG`, `Seahorse.PNG`, `tetra(blue).PNG`, `tetra(green).PNG`
- **Rare Fish (`RARE_PUFFER`):** `puffer_fish.PNG` → transforms into `puffer_fish(rare).PNG` upon catch.

## UI Sections
- **Top-Right Score Chart (`.score-chart`):** Total fish caught counter, per-species catch table (`#score-breakdown`), and rare puffer tally (`#rare-score`).
- **Bottom Control & Reset Section (`.bottom-bar`):**
  - `#connect-btn` (`Connect ESP32-S3`)
  - `#reset-btn` (`Reset / Restart Game`)
  - `#sensor-diagnostics` (`#dist-readout`, `#sensor-message`) and `#error-banner`
- **Rare Catch Pop-up (`#rare-modal`):** Displays `"Purrfect Catch!"`, `Images/puffer_fish(rare).PNG`, and `#modal-restart-btn` (`Restart Gameplay`).
