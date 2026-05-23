const express = require('express');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  console.error('ERROR: ADMIN_PASSWORD env variable is required');
  process.exit(1);
}
const DATA_FILE = path.join(__dirname, 'data', 'schedule.json');

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// --- Helpers ---
function loadSchedule() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function saveSchedule(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function requireAuth(req, res, next) {
  if (req.cookies.admin_token === ADMIN_PASSWORD) return next();
  return res.status(401).json({ error: 'Nicht autorisiert' });
}

// --- Public API ---
app.get('/api/schedule', function(req, res) {
  res.json(loadSchedule());
});

// --- Auth ---
app.post('/api/login', function(req, res) {
  if (req.body.password === ADMIN_PASSWORD) {
    res.cookie('admin_token', ADMIN_PASSWORD, { httpOnly: true, sameSite: 'strict', maxAge: 7 * 24 * 3600 * 1000 });
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Falsches Passwort' });
});

app.post('/api/logout', function(req, res) {
  res.clearCookie('admin_token');
  res.json({ ok: true });
});

app.get('/api/auth-check', function(req, res) {
  res.json({ authenticated: req.cookies.admin_token === ADMIN_PASSWORD });
});

// --- Admin API ---
app.put('/api/schedule/:dayIdx/:blockIdx', requireAuth, function(req, res) {
  var schedule = loadSchedule();
  var di = parseInt(req.params.dayIdx);
  var bi = parseInt(req.params.blockIdx);
  if (!schedule[di] || !schedule[di].blocks[bi]) {
    return res.status(404).json({ error: 'Block nicht gefunden' });
  }
  var block = schedule[di].blocks[bi];
  var body = req.body;

  if (body.ort !== undefined) block.ort = String(body.ort);
  if (body.mitnehmen !== undefined) {
    if (typeof body.mitnehmen === 'string') {
      block.mitnehmen = body.mitnehmen.split(',').map(function(s) { return s.trim(); }).filter(Boolean);
    } else {
      block.mitnehmen = body.mitnehmen;
    }
  }
  if (body.links !== undefined) block.links = body.links;

  saveSchedule(schedule);
  res.json({ ok: true, block: block });
});

// --- Serve pages ---
app.get('/admin', function(req, res) {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, function() {
  console.log('Kursprogramm läuft auf http://localhost:' + PORT);
});
