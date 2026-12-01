# 07 — Acceptance Checks

## 1. Firmware & Upload
- [ ] PlatformIO builds and uploads `src/main.cpp` without `spi_flash` size mismatch errors.
- [ ] Serial Monitor (if opened briefly) prints `READY:KITTY_AQUARIUM` followed by `DIST:<cm>` or `DIST:OOR`.

## 2. Webpage Layout & Layering
- [ ] `Images/background.png` renders at the bottom, fish + `Images/paw.png` in the middle, and `Images/led display.png` on top.
- [ ] All 9 normal fish species swim smoothly within the tank boundaries without exceeding the background.
- [ ] Top-right **Score Chart** displays `FISH CAUGHT`, per-species counts, and `Rare Puffer`.
- [ ] Bottom section displays **Connect ESP32-S3**, **Reset / Restart Game**, and live sensor diagnostics.

## 3. Sensor & Cat Paw Interaction
- [ ] Clicking **Connect ESP32-S3** in Chrome/Edge connects at `115200` baud and sets status to `SENSOR: ONLINE`.
- [ ] Moving a hand between `3 cm` and `25 cm` moves the cat paw smoothly down and up on the right side of the tank.

## 4. Catch Mechanics & Hardware Outputs
- [ ] Catching a normal fish turns on the LED (`GPIO 11`) briefly, increments the Score Chart, and retracts the paw to the top.
- [ ] Catching `puffer_fish.PNG` turns on the LED (`GPIO 11`), plays the `220 Hz` buzzer tone (`GPIO 18`), transforms the sprite into `puffer_fish(rare).PNG`, retracts the paw, and opens the **"Purrfect Catch!"** pop-up.
- [ ] Clicking **Restart Gameplay** in the pop-up resets the score, respawns fish, and resumes play.

## 5. Error States & Reset
- [ ] Removing your hand for `> 6 seconds` triggers `SENSOR: NO HAND` and displays the warning banner.
- [ ] Clicking **Reset / Restart Game** clears any error banner, resets scores/fish/paw, and sends `RESET` to the ESP32-S3.
