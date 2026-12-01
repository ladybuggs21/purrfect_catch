# 03 — Backend & Firmware (ESP32-S3)

## Files
- [platformio.ini](file:///Users/pols/Desktop/TestDistance/platformio.ini) — PlatformIO environment (`esp32-s3-devkitc-1`, `8MB` flash, `dio_opi`, `dio` flash mode, `opi` PSRAM, `115200` baud, `-DARDUINO_USB_CDC_ON_BOOT=1`).
- [src/main.cpp](file:///Users/pols/Desktop/TestDistance/src/main.cpp) — Non-blocking Arduino firmware for sensor streaming and LED/buzzer control.

## Hardware Pinout
| Component | Pin | Direction | Notes |
| --- | --- | --- | --- |
| HC-SR04 `VCC` | `5V` | Power | External 5V or bridged 5V rail (shared `GND`) |
| HC-SR04 `TRIG` | `GPIO 4` | `OUTPUT` | `10 µs` trigger pulse |
| HC-SR04 `ECHO` | `GPIO 5` | `INPUT` | `25 ms` `pulseIn` timeout |
| HC-SR04 `GND` | `GND` | Ground | Common ground |
| LED | `GPIO 11` | `OUTPUT` | Active `HIGH` |
| Buzzer (2-pin) | `GPIO 18` | `OUTPUT` | `tone(18, 220)` low tone |

## Serial Protocol (`115200` baud, `\n`-delimited)
### Outgoing (ESP32-S3 → Browser)
- `READY:KITTY_AQUARIUM` — Sent once after `setup()`.
- `DIST:<cm>` — Sent every `60 ms` with one decimal place (e.g. `DIST:14.2`).
- `DIST:OOR` — Sent when `pulseIn()` times out (`duration == 0`).
- `ACK:RESET` — Sent in response to `RESET`.

### Incoming (Browser → ESP32-S3)
- `LED_PULSE` — Turns `GPIO 11` `HIGH` for `500 ms` (`LED_PULSE_MS`) non-blockingly.
- `LED_ON` / `LED_OFF` — Direct LED control.
- `BUZZ_RARE` — Plays `220 Hz` (`LOW_TONE_HZ`) on `GPIO 18` for `650 ms` (`BUZZER_DURATION_MS`) using a `buzzerActive` guard so `noTone()` is only called after `tone()`.
- `RESET` — Stops LED and buzzer immediately and replies `ACK:RESET`.
