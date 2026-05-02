Set-Content README.md "# LossTrack

Every second your company bleeds money. LossTrack makes that impossible to ignore.

A full-stack financial dashboard that tracks losses in real time — down to the dollar, per second, live from a Node.js backend.

## The problem it solves
Most finance dashboards show you last month. LossTrack shows you right now. Watch the counter tick up. See exactly which department is hemorrhaging cash. Know your runway before it is too late.

## What makes it different
- Loss counter updates every single second from the server
- 7 live REST API endpoints powering every number on screen
- Add loss alerts in real time directly from the dashboard
- Burn rate, runway, and depletion date calculated on the backend
- Department breakdown with live spend vs budget tracking

## Tech stack
- Backend: Node.js and Express
- Frontend: HTML, CSS, JavaScript
- Architecture: REST API with real-time polling

## Run it
npm install
npm start
Open http://localhost:3000

## API
GET /api/live — loss counter ticking every second
GET /api/summary — burn rate, runway, YTD loss
GET /api/departments — spend vs budget per team
GET /api/alerts — live alert feed
POST /api/alerts — push new alerts from the UI
PATCH /api/departments/:id — update department spend"

git add README.md
git commit -m "High impact README"
git push origin main
