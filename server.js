// server.js — Express server for SafeRoute India backend
const express = require('express');
const cors = require('cors');
const path = require('path');
const Database = require('better-sqlite3');
const { router, setDb } = require('./api/routes');

const PORT = process.env.PORT || 3001;
const DB_PATH = path.join(__dirname, 'db', 'safety.db');

// Init DB
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL'); // Better concurrent read performance
setDb(db);

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// API routes
app.use('/api', router);

// Graceful shutdown
process.on('SIGINT', () => {
  db.close();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`🚀 SafeRoute India API running at http://localhost:${PORT}`);
  console.log(`   Districts: http://localhost:${PORT}/api/districts`);
});
