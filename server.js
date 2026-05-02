const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── IN-MEMORY DATABASE ──────────────────────────────────────────────
let db = {
  company: {
    name: "Acme Corp",
    startDate: "2026-01-01",
    cashReserves: 2900000,
  },

  departments: [
    { id: 1, name: "Operations",  color: "#ff2d2d", budget: 800000, spent: 1240000 },
    { id: 2, name: "Marketing",   color: "#f59e0b", budget: 600000, spent: 820000  },
    { id: 3, name: "R&D",         color: "#6366f1", budget: 700000, spent: 680000  },
    { id: 4, name: "Logistics",   color: "#22c55e", budget: 500000, spent: 410000  },
    { id: 5, name: "HR",          color: "#ec4899", budget: 300000, spent: 289000  },
    { id: 6, name: "IT",          color: "#14b8a6", budget: 250000, spent: 224000  },
    { id: 7, name: "Sales",       color: "#a78bfa", budget: 400000, spent: 360000  },
    { id: 8, name: "Finance",     color: "#fb923c", budget: 200000, spent: 198000  },
  ],

  monthlyLoss: [
    { month: "Jan 25", loss: 210000 }, { month: "Feb 25", loss: 245000 },
    { month: "Mar 25", loss: 280000 }, { month: "Apr 25", loss: 260000 },
    { month: "May 25", loss: 310000 }, { month: "Jun 25", loss: 295000 },
    { month: "Jul 25", loss: 320000 }, { month: "Aug 25", loss: 340000 },
    { month: "Sep 25", loss: 290000 }, { month: "Oct 25", loss: 370000 },
    { month: "Nov 25", loss: 388000 }, { month: "Dec 25", loss: 355000 },
    { month: "Jan 26", loss: 370000 }, { month: "Feb 26", loss: 382000 },
    { month: "Mar 26", loss: 390000 }, { month: "Apr 26", loss: 398000 },
    { month: "May 26", loss: 402000 },
  ],

  alerts: [
    { id: 1, level: "critical", title: "Operations overspend",      dept: "Operations",  amount: 8400,  time: new Date(Date.now() - 2 * 60000).toISOString() },
    { id: 2, level: "critical", title: "Vendor contract waste",     dept: "Procurement", amount: 22100, time: new Date(Date.now() - 14 * 60000).toISOString() },
    { id: 3, level: "warning",  title: "Ad spend spike detected",   dept: "Marketing",   amount: 5200,  time: new Date(Date.now() - 60 * 60000).toISOString() },
    { id: 4, level: "warning",  title: "Idle SaaS subscriptions",   dept: "IT",          amount: 1840,  time: new Date(Date.now() - 3 * 3600000).toISOString() },
    { id: 5, level: "info",     title: "Monthly report generated",  dept: "Finance",     amount: 0,     time: new Date(Date.now() - 5 * 3600000).toISOString() },
  ],

  // Live loss ticks up every second on the server
  lossStartOfDay: 4821394,
  dayStartTime: Date.now(),
};

const LOSS_PER_SECOND = 4.97; // $298/min

// ── HELPERS ─────────────────────────────────────────────────────────
function getLiveLoss() {
  const elapsed = (Date.now() - db.dayStartTime) / 1000;
  return Math.round(db.lossStartOfDay + elapsed * LOSS_PER_SECOND);
}

function getBurnRate() {
  const total = db.departments.reduce((s, d) => s + d.spent, 0);
  return Math.round(total / 17); // avg monthly over 17 months
}

function getRunway() {
  const monthly = getBurnRate();
  return parseFloat((db.company.cashReserves / monthly).toFixed(1));
}

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

// ── ROUTES ───────────────────────────────────────────────────────────

// GET /api/summary — top-level KPIs
app.get('/api/summary', (req, res) => {
  const totalLoss = getLiveLoss();
  const burnRate = getBurnRate();
  const runway = getRunway();
  const totalSpent = db.departments.reduce((s, d) => s + d.spent, 0);
  const totalBudget = db.departments.reduce((s, d) => s + d.budget, 0);

  res.json({
    totalLossYTD: totalLoss,
    burnRateMonthly: burnRate,
    runwayMonths: runway,
    budgetOverrunPct: Math.round((totalSpent / totalBudget) * 100),
    projectedAnnual: Math.round(burnRate * 12),
    lossPerMinute: Math.round(LOSS_PER_SECOND * 60),
    lossPerHour: Math.round(LOSS_PER_SECOND * 3600),
    lossToday: Math.round(LOSS_PER_SECOND * ((Date.now() - db.dayStartTime) / 1000)),
    cashReserves: db.company.cashReserves,
    cashUsedPct: Math.round(((db.company.cashReserves - (db.company.cashReserves - totalSpent * 0.1)) / db.company.cashReserves) * 100),
  });
});

// GET /api/departments — all department data
app.get('/api/departments', (req, res) => {
  const data = db.departments.map(d => ({
    ...d,
    loss: d.spent - d.budget,
    overrunPct: Math.round(((d.spent - d.budget) / d.budget) * 100),
    trend: d.spent > d.budget ? 'up' : 'down',
  }));
  res.json(data);
});

// GET /api/monthly — monthly loss trend
app.get('/api/monthly', (req, res) => {
  res.json(db.monthlyLoss);
});

// GET /api/alerts — recent alerts
app.get('/api/alerts', (req, res) => {
  res.json(db.alerts.map(a => ({ ...a, timeAgo: timeAgo(a.time) })));
});

// POST /api/alerts — add new alert
app.post('/api/alerts', (req, res) => {
  const { title, dept, amount, level } = req.body;
  if (!title || !dept) return res.status(400).json({ error: 'title and dept required' });
  const alert = {
    id: db.alerts.length + 1,
    level: level || 'warning',
    title, dept,
    amount: amount || 0,
    time: new Date().toISOString(),
  };
  db.alerts.unshift(alert);
  db.alerts = db.alerts.slice(0, 20); // keep last 20
  res.status(201).json(alert);
});

// PATCH /api/departments/:id — update a department's spend
app.patch('/api/departments/:id', (req, res) => {
  const dept = db.departments.find(d => d.id === parseInt(req.params.id));
  if (!dept) return res.status(404).json({ error: 'Department not found' });
  if (req.body.spent !== undefined) dept.spent = req.body.spent;
  if (req.body.budget !== undefined) dept.budget = req.body.budget;
  res.json(dept);
});

// GET /api/live — real-time loss tick (poll every second)
app.get('/api/live', (req, res) => {
  res.json({
    totalLoss: getLiveLoss(),
    lossPerSecond: LOSS_PER_SECOND,
    timestamp: new Date().toISOString(),
  });
});

// ── START ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`LossTrack server running on http://localhost:${PORT}`));
