# 06 — Technical Specification

## Hardware & Build Configuration
- **MCU:** ESP32-S3 (`esp32-s3-devkitc-1`)
- **Flash / PSRAM:** `8MB` (`8388608` bytes), `board_build.flash_mode = dio`, `board_build.psram_type = opi`, `board_build.arduino.memory_type = dio_opi`
- **USB CDC:** `-DARDUINO_USB_CDC_ON_BOOT=1`, `115200` baud
- **Pins:** `TRIG = 4`, `ECHO = 5`, `LED = 11`, `BUZZER = 18`

## Timing & Gameplay Constants
| Parameter | Value | Location |
| --- | --- | --- |
| Sensor poll interval | `60 ms` | `src/main.cpp` (`SENSOR_INTERVAL_MS`) |
| `pulseIn` timeout | `25000 µs` | `src/main.cpp` |
| LED catch pulse | `500 ms` | `src/main.cpp` (`LED_PULSE_MS`) |
| Rare buzzer frequency | `220 Hz` | `src/main.cpp` (`LOW_TONE_HZ`) |
| Rare buzzer duration | `650 ms` | `src/main.cpp` (`BUZZER_DURATION_MS`) |
| Distance → Paw mapping | `3.0–25.0 cm` → `66%–4%` top | `app.js` (`SENSOR_MIN_CM`, `SENSOR_MAX_CM`) |
| Paw retract duration | `850 ms` | `app.js` (`triggerPawRetract`) |
| Rare puffer spawn interval | `14–22 s` | `app.js` (`scheduleNextRare`) |
| No-hand warning timeout | `6000 ms` | `app.js` (`NO_HAND_TIMEOUT_MS`) |

## Asset Specifications (Unmodified)
- `Images/background.png` & `Images/led display.png`: `3412 × 2697 px` (viewport aspect ratio `3412 / 2697`)
- Fish PNGs (`nemo.PNG`, `bannerfish.PNG`, `yellowfish.PNG`, `pinkfish.PNG`, `moorish idol.PNG`, `dory.PNG`, `Seahorse.PNG`, `tetra(blue).PNG`, `tetra(green).PNG`, `puffer_fish.PNG`, `puffer_fish(rare).PNG`): `2752 × 2064 px`
- `Images/paw.png`: `736 × 736 px`

## Local Hosting
Web Serial requires a secure context (`http://localhost` or `https://`). Serve the project root with:
```sh
python3 -m http.server 8000
```
Then open `http://localhost:8000` in Chrome or Edge.
