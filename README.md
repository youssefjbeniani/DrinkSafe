# DrinkSafe

An ESP32 sends three measurements to ThingSpeak. This dashboard plots total dissolved solids (ppm), water temperature (°C) and a water-quality score out of 100. You can switch between one, six and 24 hours of readings or review threshold alerts. The labels describe the sensor readings. They cannot certify that water is safe to drink.

This is my fork of [EdemAb6/DrinkSafe](https://github.com/EdemAb6/DrinkSafe), a university final-year project from 2026. [View the dashboard](https://drink-safe.vercel.app) or open the [Wokwi circuit](https://wokwi.com/projects/461760647843685377).

## What runs where

- React, Vite and Chart.js display readings and charts. The browser talks to Express.
- Express checks the session cookie and device ownership, then reads ThingSpeak fields 1, 2 and 3 in the order above.
- PostgreSQL stores accounts and devices. Saving readings is optional. Enable it for CSV export and persistent history.

## Local setup

Use Node.js 22.12+ or 24, npm, PostgreSQL with `psql`, and a development ThingSpeak channel. Run these commands in PowerShell from the repository root.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
cd ../frontend
npm ci
Copy-Item .env.example .env.local
cd ..
```

In `backend/.env`, set the database connection URL, a randomly generated `JWT_SECRET` of at least 32 characters and the channel ID and read key. Use a dedicated local database. Leave `DB_SSL=false` only for local development. Keep the read key on the server. The frontend example points to Vite's local `/api` proxy.

With the database created, apply the migrations. Enter your local database user and database name when prompted. These commands do not load `.env`.

```powershell
$dbUser = Read-Host "PostgreSQL user"
$dbName = Read-Host "Database name"
psql -v ON_ERROR_STOP=1 -U $dbUser -d $dbName -f backend/migrations/001_initial.sql
psql -v ON_ERROR_STOP=1 -U $dbUser -d $dbName -f backend/migrations/002_auth_device_ownership.sql
npm run dev --prefix backend
```

Open [the health endpoint](http://localhost:3000/health). An `ok` response means the API is running. It doesn't check the database or sensor connection.

In a second terminal at the repository root, run `npm run dev --prefix frontend`. Open [localhost:5173](http://localhost:5173), register and add your channel as a device. Use only a test channel you control. Registering a channel ID in the dashboard does not prove control of the external channel.

Set `PERSIST_READINGS=true` and restart the backend to store samples. Repeated polls use the device and ThingSpeak entry ID to avoid duplicates. The CSV endpoint is `/api/readings/export.csv`.

## Checks

Run `node --test` from `backend` to check the public health route, session requirements, sensor requests and threshold boundaries offline. Run `npm run build` from `frontend` to generate `dist/`.

## Further reading

[Architecture](docs/architecture.md) · [Deployment](docs/deployment.md) · [Security](docs/security.md) · [Alert thresholds](backend/src/services/classification.service.js)
