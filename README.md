# LossTrack — Financial Hemorrhage Dashboard

A full-stack financial loss tracking dashboard with a live Node.js backend and real-time frontend.

## Stack
- **Backend**: Node.js + Express REST API
- **Frontend**: Vanilla HTML/CSS/JS (served statically by Express)
- **Data**: In-memory store with live loss simulation

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/summary` | Top-level KPIs — burn rate, runway, YTD loss |
| GET | `/api/departments` | All department spend vs budget |
| GET | `/api/monthly` | Monthly loss trend (17 months) |
| GET | `/api/alerts` | Recent loss alerts feed |
| POST | `/api/alerts` | Add a new alert |
| PATCH | `/api/departments/:id` | Update a department spend |
| GET | `/api/live` | Real-time loss tick (poll every second) |

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3000 in your browser.

## Features
- Live loss counter ticking up every second from the server
- Real-time API polling — summary every 10s, alerts every 15s
- POST new alerts directly from the dashboard UI
- Department breakdown with donut chart and trend indicators
- Cash runway analysis with depletion date warning
- Emergency ticker bar with live server stats
