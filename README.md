# Cyclone Ready — Offline Emergency PWA

An offline-first Progressive Web App built with plain HTML, CSS, and vanilla JavaScript. All checklist progress, custom contacts, radio frequencies, and timestamped storm logs are stored locally in `localStorage` (and damage photos/records in IndexedDB), and all app assets including `jsPDF` and `JSZip` are cached via `service-worker.js` so it works with zero internet connection and can be installed via **Add to Home Screen**.

## Features

- **Prep Checklists:** Interactive checklists for **Watch (48h)**, **Warning (24h)**, and **Grab Bag**, with overall and per-list progress bars, custom item entry, and reset controls.
- **Supply Calc:** Offline household calculator (adults, children, pets, 3/5/7-day presets, optional generator wattage & run hours) that computes drinking/hygiene water, non-perishable meals, pet food, snack buffer, unleaded fuel with 20% reserve, and power/lighting supplies, with check-off boxes and a button to push water and fuel targets into the **Watch (48h)** checklist.
- **Storm Mode:** Prominent **Eye of the Storm** safety warning, editable quick-dial `tel:` emergency numbers, local AM/FM radio frequency card, a **Flashlight** card with full-screen Red / White screen lights (tap anywhere to close, Screen Wake Lock support when available) plus a **Rear Flashlight** toggle that drives the phone's actual camera LED torch on Android Chrome (iPhone/Safari users use White Light), **Live Cyclone Trackers & Alerts** (connectivity indicator, 8 pre-loaded BOM/JTWC/SecureNT/NT Road Report/Power and Water/Windy links, custom links saved in `localStorage`, and a collapsible offline BOM Category 1–5 wind guide), plus an offline **Local Directory (Darwin, Palmerston & Rural)**.
- **Log & Notes:** One-tap timestamped quick stamps and custom log entries for power outages, generator fuel, family check-ins, and storm notes, with category filters and clipboard export.
- **Recovery & Claims:** Offline post-cyclone safety & hazard checklist, timestamped damage & pre-storm photo logger backed by **IndexedDB** (with automatic max-1600px JPEG compression and optional GPS coordinates), and one-tap offline exporters for an **Insurance Claim PDF** (`jsPDF`) and **Full Evidence ZIP** (`JSZip` bundling the PDF, `damage_log.csv`, and dated category-named JPEG photos).

## Test Locally

Service workers require `http://localhost` (or `https://`). From this folder, start any static server:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser (or use DevTools → Application → Service Workers / Offline to verify offline behavior, or install it to your phone's home screen).
