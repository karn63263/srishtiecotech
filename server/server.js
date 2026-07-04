require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const session = require('express-session');

const contactRoutes = require('./routes/contact');
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const requireAuth = require('./middleware/requireAuth');
const db = require('./db'); // ensures tables exist on boot

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

app.set('trust proxy', 1);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '100kb' }));

app.use(session({
  name: 'srishti.sid',
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 8, // 8 hours
  },
}));

// ---------- API ----------
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: Date.now() }));
app.use('/api/contact', contactRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// Admin stats (small enough to keep inline)
app.get('/api/admin/stats', requireAuth, (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS c FROM leads').get().c;
  const newCount = db.prepare("SELECT COUNT(*) AS c FROM leads WHERE status = 'new'").get().c;
  const chatCount = db.prepare('SELECT COUNT(*) AS c FROM chat_logs').get().c;
  res.json({ total, newCount, chatCount });
});

// ---------- Protect the admin dashboard page itself ----------
// Registered BEFORE static so it can't be reached by requesting the file
// directly (login page stays public). Every path that could resolve to the
// dashboard HTML must be gated here.
function serveDashboardIfAuthed(req, res) {
  if (req.session && req.session.adminId) {
    return res.sendFile(path.join(PUBLIC_DIR, 'admin', 'index.html'));
  }
  res.redirect('/admin/login.html');
}
app.get(['/admin', '/admin/', '/admin/index.html'], serveDashboardIfAuthed);

// ---------- Static frontend ----------
app.use(express.static(PUBLIC_DIR));

app.use((req, res) => {
  res.status(404).sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Srishti Eco Tech server running on http://localhost:${PORT}`);
});
