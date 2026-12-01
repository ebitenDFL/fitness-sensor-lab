# Fitness Sensor Lab Web V0.2

Standalone Web Bluetooth heart-rate sensor test application for Garmin and other Bluetooth LE Heart Rate Service devices.

## Live app

https://ebitendfl.github.io/fitness-sensor-lab/

## Features

- Live heart-rate display and recent-sample graph
- RR interval parsing and counters when the sensor transmits them
- Battery level and skin-contact status when available
- Packet count, average heart rate, and elapsed time
- Disconnect and reconnect controls
- In-memory session data with CSV export

## Use

1. Open the HTTPS app in a Web Bluetooth-capable browser. On iPhone or iPad, use Bluefy.
2. For a Garmin Forerunner, enable heart-rate broadcast. For an HRM 600, wear the strap and enable open mode.
3. Select **Connect sensor** and choose the device.
4. Keep the page visible and the screen awake during the session.
5. Export CSV before starting another connection or closing the page.

RR intervals and battery information depend on what the connected device broadcasts.

## Privacy

Sensor readings are held in browser memory only. The app has no account system, analytics, backend, or server upload. Exported CSV files remain on the user's device unless the user shares them separately.

## Source

The complete application is the standalone [`index.html`](index.html) file. It contains the HTML, styles, JavaScript, Bluetooth connection logic, heart-rate decoder, CSV export, and the original self-tests.

This application is a connection and data-inspection tool, not a medical device.
