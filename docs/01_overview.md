# 01 — Project Overview

## Concept
**Kitty's 2000s LED Aquarium** is an interactive physical-computing mini-game where the player acts as a cat trying to catch fish swimming inside a retro 2000s-themed LED aquarium webpage.

An **HC-SR04** ultrasonic distance sensor connected to an **ESP32-S3** tracks the player's hand height in real time and moves a cat paw up and down on the right side of the tank over **Web Serial (USB)**.

## Core Gameplay
- **Hand → Cat Paw:** Moving your hand closer (`3 cm`) lowers the cat paw into the tank; moving your hand away (`25 cm`) raises it back toward the top.
- **Normal Fish Catch:** Touching any swimming fish triggers the physical **LED (`GPIO 11`)**, updates the **top-right 2000s Score Chart**, and retracts the cat paw to its resting position.
- **Rare Puffer Fish:** Occasionally, `puffer_fish.PNG` swims across the tank. Catching it lights the **LED (`GPIO 11`)**, plays a low tone on the **buzzer (`GPIO 18`)**, transforms the sprite into `puffer_fish(rare).PNG`, and opens the **"Purrfect Catch!"** 2000s pop-up with a **Restart Gameplay** button.
- **Reset & Recovery:** A dedicated **Sensor & Reset Control** panel below the aquarium lets the player connect, view live diagnostics, and reset gameplay if the sensor is disconnected, out of range, or the page glitches.

## Project Structure
```textd
TestDistance/
├── docs/
│   ├── 01_overview.md
│   ├── 02_frontend.md
│   ├── 03_backend.md
│   ├── 04_flow_chart.md
│   ├── 05_error_states.md
│   ├── 06_tech_spec.md
│   └── 07_acceptance_checks.md
├── Images/                 # Unmodified user artwork assets
├── include/
├── lib/
├── src/
│   └── main.cpp            # ESP32-S3 Arduino firmware
├── index.html              # 2000s-themed webpage
├── styles.css              # Retro 2000s window & aquarium styling
├── app.js                  # Game loop, collision, & Web Serial logic
└── platformio.ini          # PlatformIO config (ESP32-S3, 8MB DIO/OPI)
```
