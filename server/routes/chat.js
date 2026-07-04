const express = require('express');
const rateLimit = require('express-rate-limit');
const db = require('../db');

const router = express.Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages. Please slow down a little.' },
});

const KB = [
  { keys: ['what is epr', 'extended producer', 'definition'],
    a: 'EPR (Extended Producer Responsibility) is a regulatory framework that holds producers, importers, and brand owners accountable for the post-consumer phase of their products. In India it covers batteries, e-waste, plastic packaging, tyres, and used oil.' },
  { keys: ['who needs', 'registration required', 'do i need'],
    a: "If your company manufactures, imports, or brands a product in a notified category and crosses the threshold quantity, you're legally required to register with CPCB and meet collection or recycling targets." },
  { keys: ['how long', 'time', 'turnaround', 'duration'],
    a: 'Most EPR filings take 4–8 weeks depending on document readiness and category. Our typical turnaround for a first-time registration is about 6 weeks.' },
  { keys: ['penalty', 'non compliance', "dont comply", 'fine'],
    a: 'CPCB can impose Environmental Compensation, suspend operations, and publicly list non-compliant entities. Penalties can run into crores depending on volume and category.' },
  { keys: ['recycler', 'producer and recycler', 'both sides'],
    a: 'Yes — we work on both sides of the EPR ecosystem: helping producers meet targets, and helping recyclers register, generate, and trade EPR credits.' },
  { keys: ['multiple categories', 'batteries and e-waste', 'several categories'],
    a: 'Yes, many clients face obligations across batteries, e-waste, and plastic packaging at once — we file and manage all of them under a single engagement.' },
  { keys: ['service', 'what do you do', 'offer'],
    a: 'We handle EPR registration, credit generation & transfer, environmental audits, ESG/BRSR advisory, ongoing CPCB portal compliance, and training workshops. Want details on any of these?' },
  { keys: ['price', 'cost', 'fee', 'charges'],
    a: 'Pricing depends on your category, scale, and scope of work. The fastest way to get a number is a 30-minute discovery call — no obligation.' },
  { keys: ['contact', 'phone', 'number', 'call'],
    a: 'You can call or WhatsApp us at +91 90029 57257, or email rajib@srishtiecotech.com. We reply within one working day.' },
  { keys: ['email'], a: 'Our email is rajib@srishtiecotech.com.' },
  { keys: ['location', 'address', 'office', 'where are you', 'map'],
    a: "You'll find our office location here: https://maps.app.goo.gl/em1AHxKCrc6P3H9i6" },
  { keys: ['hour', 'open', 'timing', 'working days'],
    a: 'Our office hours are Monday–Friday, 9:30 AM–6:30 PM IST. Urgent compliance matters get a response outside those hours via WhatsApp.' },
  { keys: ['hi', 'hello', 'hey'],
    a: "Hello! I'm the Srishti Eco Tech assistant. Ask me about EPR registration, credits, audits, ESG advisory, or how to reach the team." },
];

const FALLBACK = "I don't have a confident answer for that yet — but our compliance team will. WhatsApp us at +91 90029 57257 or email rajib@srishtiecotech.com and we'll respond within one working day.";

function findAnswer(text) {
  const t = text.toLowerCase();
  let best = null, bestScore = 0;
  KB.forEach((entry) => {
    entry.keys.forEach((k) => {
      if (t.includes(k) && k.length > bestScore) {
        best = entry.a;
        bestScore = k.length;
      }
    });
  });
  return best || FALLBACK;
}

async function askClaude(message) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 300,
        system: 'You are the website assistant for Srishti Eco Tech, an Indian EPR (Extended Producer Responsibility) compliance consultancy. Answer briefly and factually about EPR registration, credit generation, environmental audits, ESG/BRSR advisory, and how to contact the team (phone/WhatsApp +91 90029 57257, email rajib@srishtiecotech.com). If unsure, direct the visitor to contact the team directly.',
        messages: [{ role: 'user', content: message }],
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text = (data.content || []).map((b) => b.text || '').join('\n').trim();
    return text || null;
  } catch (err) {
    return null;
  }
}

router.post('/', chatLimiter, async (req, res) => {
  const { message, sessionId } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: 'Missing message' });
  }

  const trimmed = String(message).trim().slice(0, 1000);
  let reply = await askClaude(trimmed);
  if (!reply) reply = findAnswer(trimmed);

  try {
    db.prepare('INSERT INTO chat_logs (session_id, message, reply) VALUES (?, ?, ?)')
      .run(sessionId || null, trimmed, reply);
  } catch (err) {
    // logging failures shouldn't break the chat response
  }

  res.json({ reply });
});

module.exports = router;
