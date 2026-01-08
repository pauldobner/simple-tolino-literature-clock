# Simple Literature Clock for Tolino

A lightweight, offline-capable literature clock optimized for eReaders (specifically Tolino).

## Features
- Displays literary quotes matching the current time.
- Offline (no internet required).
- optimized for eInk screens (high contrast, large text).
- Multilingual support (English, German, or Both).
- Settings menu (click the gear icon).

## Installation
1. Connect your Tolino to your computer via USB.
2. Copy this entire folder (`simple_tolino_clock`) to the root of the Tolino's storage.
3. Disconnect USB.
4. On the Tolino, open the web browser (or Fully Kiosk Browser).
5. Enter the URL: `file:///sdcard/simple_tolino_clock/index.html`
   (Note: The path might vary depending on where you copied it. It could be `/mnt/sdcard/...` or similar).

## Troubleshooting
- **Loading stays on screen**: Ensure the `quotes` folder is inside the `simple_tolino_clock` folder.
- **Wrong time**: The clock uses the device's system time.

## Data Source
Quotes are loaded from `quotes/quotes.en-US.csv` and `quotes/quotes.de-DE.csv`.
