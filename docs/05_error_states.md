# 05 — Error States & Recovery

| Error State | Trigger Condition | UI / Hardware Behavior | Recovery Action |
| --- | --- | --- | --- |
| **Sensor Offline** | Initial state before connecting | `#status-pill` shows `SENSOR: OFFLINE`; paw stays at resting top (`4%`). | Click **Connect ESP32-S3** in Chrome or Edge. |
| **Unexpected Disconnect** | USB unplugged or serial read error | `readSerialLoop()` catches error, re-enables `#connect-btn`, shows `#error-banner`, sets `SENSOR: OFFLINE`. | Reconnect USB cable, click **Connect ESP32-S3**, or press **Reset / Restart Game**. |
| **No Hand / Out of Range** | `DIST:OOR` or no valid distance for `> 6000 ms` (`NO_HAND_TIMEOUT_MS`) | `#status-pill` turns amber (`SENSOR: NO HAND`), `#dist-readout` shows `Out of range`, `#error-banner` appears, paw returns to top. | Place hand `3–25 cm` above HC-SR04 or press **Reset / Restart Game**. |
| **Invalid Sensor Data** | `NaN`, `<= 0`, or `> 400 cm` | `#dist-readout` displays `Invalid`; ignored for paw movement. | Check HC-SR04 `TRIG`/`ECHO`/`5V`/`GND` wiring and press **Reset / Restart Game**. |
| **Unsupported Browser** | `navigator.serial` missing | `#error-banner` displays Chrome/Edge requirement. | Open `http://localhost:8000` in Google Chrome or Microsoft Edge. |
| **Upload Port Busy (`Errno 35`)** | PlatformIO Serial Monitor or Chrome still holds `/dev/cu.usbmodem...` during upload | `esptool.py` fails to lock port. | Close PlatformIO Serial Monitor tab (or disconnect Chrome tab) before uploading. |
