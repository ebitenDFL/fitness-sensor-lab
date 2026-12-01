# Fitness Sensor Lab — Web V0.2

Static, independent of NovaBody. No dependencies, backend, Apple developer account or dongle. Uses standard BLE Heart Rate Service 180D / Measurement 2A37. Reuses the SDK V0.1 decoder and connection manager; `web-transport.js` is the new adapter. `app.js` is the diagnostic view.

## Deploy
Upload this directory (index.html and the four JS modules at the same level) to any HTTPS static hosting service, such as GitHub Pages or Vercel. No build command needed. Do not open the file from the iPhone Files app as a replacement for HTTPS hosting. Open the deployed URL in Bluefy, not Safari. Chrome/Edge on Windows also supported where Web Bluetooth is available. The separately supplied single-file HTML is an alternative: upload it as index.html. No external assets or network requests beyond page loading.

## Test
1. Enable Forerunner HR broadcast, click Connect sensor, select the watch; verify live BPM and packet count for 60 seconds.
2. Check whether RR count increments. Missing RR is normal for a device that sends BPM only. Battery and contact are optional.
3. Disconnect, wear the HRM 600, set open mode and repeat. Check RR count and CSV export.
4. Turn sensor off, confirm stale BPM disappears within five seconds and connection status updates. Reconnect manually.
5. Keep the screen unlocked; background recording, actual iPhone compatibility of this new code and CSV export in Bluefy are not yet verified. Export before reconnecting; data is not persisted, and only valid recent samples (up to 36,000) are kept. Elapsed time includes disconnected time; this is a diagnostic, not a workout recording system.

No simulated sensor data. No automatic upload. No medical use.
