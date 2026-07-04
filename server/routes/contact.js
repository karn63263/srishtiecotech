const express = require('express');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this device. Please try again later, or reach us on WhatsApp.' },
});

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Public: submit the contact form
router.post('/', submitLimiter, (req, res) => {
  const { name, company, email, phone, category, message } = req.body || {};

  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!email || !isValidEmail(String(email).trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const stmt = db.prepare(`
    INSERT INTO leads (name, company, email, phone, category, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    String(name).trim().slice(0, 200),
    (company || '').trim().slice(0, 200),
    String(email).trim().slice(0, 200),
    (phone || '').trim().slice(0, 60),
    (category || '').trim().slice(0, 120),
    (message || '').trim().slice(0, 4000)
  );

  res.status(201).json({ status: 'saved', id: info.lastInsertRowid });
});

// Admin: list all leads
router.get('/', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all();
  res.json({ leads: rows });
});

// Admin: update a lead's status (new / contacted / closed)
router.patch('/:id/status', requireAuth, (req, res) => {
  const { status } = req.body || {};
  const allowed = ['new', 'contacted', 'closed'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  db.prepare('UPDATE leads SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ status: 'updated' });
});

// Admin: delete a lead
router.delete('/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
  res.json({ status: 'deleted' });
});

module.exports = router;
