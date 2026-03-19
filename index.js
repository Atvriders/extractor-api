import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH   = process.env.DB_PATH || join(__dirname, 'data', 'saves.db');

// ── DB setup ─────────────────────────────────────────────────────────────────
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS saves (
    username     TEXT PRIMARY KEY COLLATE NOCASE,
    save_data    TEXT NOT NULL,
    total_ore    REAL NOT NULL DEFAULT 0,
    updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
  );
`);

// ── Helpers ───────────────────────────────────────────────────────────────────
const USERNAME_RE = /^[a-zA-Z0-9_-]{2,20}$/;
function validateUsername(u) { return USERNAME_RE.test(u); }

// ── App ───────────────────────────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json({ limit: '64kb' }));

// GET /save/:username  — load save
app.get('/save/:username', (req, res) => {
  const { username } = req.params;
  if (!validateUsername(username)) return res.status(400).json({ error: 'Invalid username' });

  const row = db.prepare('SELECT save_data FROM saves WHERE username = ?').get(username);
  if (!row) return res.status(404).json({ error: 'No save found' });
  res.json({ save: JSON.parse(row.save_data) });
});

// POST /save/:username  — store save
app.post('/save/:username', (req, res) => {
  const { username } = req.params;
  if (!validateUsername(username)) return res.status(400).json({ error: 'Invalid username' });

  const save = req.body;
  if (!save || typeof save !== 'object') return res.status(400).json({ error: 'Invalid save data' });

  const totalOre = typeof save.totalOreExtracted === 'number' ? save.totalOreExtracted : 0;

  db.prepare(`
    INSERT INTO saves (username, save_data, total_ore, updated_at)
    VALUES (?, ?, ?, unixepoch())
    ON CONFLICT(username) DO UPDATE SET
      save_data  = excluded.save_data,
      total_ore  = excluded.total_ore,
      updated_at = excluded.updated_at
  `).run(username, JSON.stringify(save), totalOre);

  res.json({ ok: true });
});

// GET /leaderboard  — top 20 by total ore
app.get('/leaderboard', (_req, res) => {
  const rows = db.prepare(`
    SELECT username, total_ore, updated_at
    FROM saves
    ORDER BY total_ore DESC
    LIMIT 20
  `).all();
  res.json({ leaderboard: rows });
});

// Health check
app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`extractor-api running on :${PORT}`));
