# 01 — Project Overview

My idea for this project is to create a mini game. It evolves around the user, acting as a cat and trying to catch fish while they swim around in a LED aquarium from the 2000s. The whole webpage aesthetic is meant to resemble a 2000s themed webpage. With the LED aquarium in the middle. I have already created the images and uploaded them in the images file. You are not allowed to alter the images with AI. I am using an ESP32-s3 for this project that has also been already uploaded. There is a distance sensor that the user is interacting with in person and it is going to be reflected as a cat paw on the webpage. The cat paw is only meant to move up and down as it is triggered by the distance sensor and it stays on the right side of the aquarium. I need you to animate the fish swim like they would swim in a LED light aquarium, not surpassing the background that I provided. The fish that would be usually swimming would be the nemo, bannerfish, yellowfish, pinkfish, moorish fish, dory, seahorse, tetra(blue), tetra(green). The led display that I provided goes on top, then the fish and then the background, they are stacked like layers. When the cat paw touches one of the fish the LED light will turn on. Once successful the cat paw would retract back into its original location. I also want you to include 2000s themed score chart on the top right side, letting the user know how many fish they have caught. Every once in a while would swim the puffer_fish this is considered a rare fish. Once the user gets this rare fish the buzzer plays a tone and it transforms into the puffer_fish(rare) that I provided. There is a pop-up that comes on the screen also 2000s themed saying you caught the Puffer Fish making it a Purrfect Catch, with a button for the choice to restart the gameplay. In case of error if the sensor disconnected, invalid, or out of range there is no hand detected after a while or the web page is glitching there should be a side section below the aquarium of a reset button that the player is able to press to restart. I have already uploaded the pins but just in case there is a distance sensor (HC-SR04) the VCC is in 5v, trig is pin 4, echo is pin 5 and GND is connected to GND. The LED light is in pin 11. And a buzzer is in pin 18. Which I have already tested. 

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
