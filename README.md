# Effort Calculator

Before buying something, see how many hours of your own work it costs.

**Live Demo:** https://regal-pegasus-9cfd07.netlify.app/

## Features

- Single-screen, privacy-first calculator — all calculations happen locally on the device
- Indian digit grouping for salary and product price inputs (e.g., `1,25,000`)
- Supports decimal working hours per day (`1`–`24`) and working days per month (`1`–`31`, default `26`)
- Live result updates with rounded-minute accuracy (never shows `60 min`)
- Shows equivalent work months when effort exceeds monthly working days
- Visual **work days grid** showing filled and partial hour segments (switches to month blocks above 30 days)
- Light and dark mode support, safe-area aware, accessible labels, and **Clear price** quick reset

## Example

- Salary: `₹30,000` / month
- Hours per day: `8`
- Days per month: `26`
- Product price: `₹5,000`
- Result: **`34 h 40 min`** (`about 4.3 work days`, `you earn ₹144 per hour`)

## Development

```bash
npm install
npm start        # Expo Go (Android / iOS)
npm run web      # Run in browser
npm test         # Run calculation unit tests
npm run typecheck
```
