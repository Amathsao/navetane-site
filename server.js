require('dotenv').config();
const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'db.json');
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-moi';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-change-moi';

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 8 } // 8h
}));

// ---------- Aides pour lire/écrire la "base de données" JSON ----------
function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
function newId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ---------- Middleware qui protège les routes admin ----------
function requireAuth(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.status(401).json({ error: 'Non authentifié' });
}

// ============ ROUTES PUBLIQUES ============

// Liste des matchs (programme) + infos du direct en cours s'il y en a un
app.get('/api/matches', (req, res) => {
  const db = readDB();
  res.json(db.matches);
});

// Liste des équipes
app.get('/api/teams', (req, res) => {
  const db = readDB();
  res.json(db.teams);
});

// ============ AUTHENTIFICATION ADMIN ============

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password && password === ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    return res.json({ ok: true });
  }
  return res.status(401).json({ error: 'Mot de passe incorrect' });
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/admin/session', (req, res) => {
  res.json({ isAdmin: !!(req.session && req.session.isAdmin) });
});

// ============ ROUTES ADMIN (protégées) ============

// --- Matchs ---
app.post('/api/admin/matches', requireAuth, (req, res) => {
  const db = readDB();
  const m = req.body;
  const match = {
    id: newId('m'),
    teamA: m.teamA || '',
    teamB: m.teamB || '',
    date: m.date || '',
    heure: m.heure || '',
    lieu: m.lieu || '',
    prix: Number(m.prix) || 0,
    isLive: !!m.isLive,
    youtubeId: m.youtubeId || ''
  };
  db.matches.push(match);
  writeDB(db);
  res.json(match);
});

app.put('/api/admin/matches/:id', requireAuth, (req, res) => {
  const db = readDB();
  const idx = db.matches.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Match introuvable' });
  db.matches[idx] = { ...db.matches[idx], ...req.body, id: db.matches[idx].id };
  writeDB(db);
  res.json(db.matches[idx]);
});

app.delete('/api/admin/matches/:id', requireAuth, (req, res) => {
  const db = readDB();
  db.matches = db.matches.filter(x => x.id !== req.params.id);
  writeDB(db);
  res.json({ ok: true });
});

// --- Équipes ---
app.post('/api/admin/teams', requireAuth, (req, res) => {
  const db = readDB();
  const t = req.body;
  const team = { id: newId('t'), name: t.name || '', zone: t.zone || '' };
  db.teams.push(team);
  writeDB(db);
  res.json(team);
});

app.put('/api/admin/teams/:id', requireAuth, (req, res) => {
  const db = readDB();
  const idx = db.teams.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Équipe introuvable' });
  db.teams[idx] = { ...db.teams[idx], ...req.body, id: db.teams[idx].id };
  writeDB(db);
  res.json(db.teams[idx]);
});

app.delete('/api/admin/teams/:id', requireAuth, (req, res) => {
  const db = readDB();
  db.teams = db.teams.filter(x => x.id !== req.params.id);
  writeDB(db);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Zone Live tourne sur http://localhost:${PORT}`);
  console.log(`Panneau admin sur http://localhost:${PORT}/admin.html`);
});
