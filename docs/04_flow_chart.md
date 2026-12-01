# 04 — Flow Charts

## Game & Sensor Loop
```mermaid
flowchart TD
    A["Start / Open Webpage"] --> B["Click Connect ESP32-S3"]
    B --> C["ESP32 Streams DIST:cm or DIST:OOR every 60ms"]
    C --> D{"Valid Distance 3-25 cm?"}
    D -- "No (OOR > 6s)" --> E["Show Error Banner + Paw Retracts to Top"]
    E --> F["Player Clicks Reset / Restart Game"]
    F --> C
    D -- "Yes" --> G["Map Distance to Paw Top% (4% - 66%)"]
    G --> H{"Paw Touches Fish?"}
    H -- "No" --> C
    H -- "Normal Fish" --> I["Send LED_PULSE + Increment Score + Retract Paw"]
    I --> J["Respawn Fish after 1.2s"]
    J --> C
    H -- "Rare Puffer Fish" --> K["Send LED_PULSE + BUZZ_RARE"]
    K --> L["Swap to puffer_fish(rare).PNG + Retract Paw"]
    L --> M["Show Purrfect Catch! Pop-up"]
    M --> N["Player Clicks Restart Gameplay"]
    N --> C
```

## Web Serial Sequence
```mermaid
sequenceDiagram
    participant User
    participant Browser as Webpage (app.js)
    participant ESP as ESP32-S3 (main.cpp)

    ESP->>Browser: DIST:12.4
    Browser->>Browser: Move paw down + check collision
    Note over Browser: Paw hits Normal Fish
    Browser->>ESP: LED_PULSE
    ESP->>ESP: GPIO 11 HIGH (500ms)
    Note over Browser: Paw hits Rare Puffer Fish
    Browser->>ESP: LED_PULSE + BUZZ_RARE
    ESP->>ESP: GPIO 11 HIGH + tone(18, 220Hz, 650ms)
    User->>Browser: Click Restart / Reset
    Browser->>ESP: RESET
    ESP-->>Browser: ACK:RESET
```
