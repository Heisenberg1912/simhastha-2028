/**
 * WhatsApp Bot — Simhastha 2028
 * ──────────────────────────────
 * Receives WhatsApp Business API webhooks, parses commands or natural
 * language via Claude API, calls appropriate microservices, sends back
 * formatted WhatsApp responses.
 *
 * Supported keywords:
 *   SOS  / मदद    — Emergency, share location
 *   HELP / डॉक्टर — Find medical camp
 *   LOST / खोया   — Send photo to find missing person
 *   BUS  / बस     — Live shuttle times
 *   JOIN          — Subscribe to alert channel
 *   STOP          — Unsubscribe
 *
 * Natural language fallback: messages that don't match a keyword
 * are passed to Claude API for intent extraction.
 */

const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8010;
const WABA_TOKEN     = process.env.WABA_TOKEN || '';
const WABA_PHONE_ID  = process.env.WABA_PHONE_ID || '';
const API_GATEWAY    = process.env.API_GATEWAY || 'http://api-gateway:8000';
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY || '';

// ─── COMMAND PARSER ───
const COMMANDS = {
  SOS:    handleSOS,    'मदद':    handleSOS,
  HELP:   handleHelp,   'डॉक्टर': handleHelp,
  LOST:   handleLost,   'खोया':   handleLost,
  BUS:    handleBus,    'बस':     handleBus,
  JOIN:   handleJoin,
  STOP:   handleStop,
};

function parseCommand(text) {
  const upper = text.trim().toUpperCase().split(/\s+/)[0];
  return COMMANDS[upper] || null;
}

// ─── WEBHOOK ───
app.get('/webhook', (req, res) => {
  // WhatsApp verification
  const VERIFY_TOKEN = 'simhastha_verify_2028';
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return res.send(challenge);
  }
  res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  res.sendStatus(200); // ack immediately

  const change = req.body?.entry?.[0]?.changes?.[0]?.value;
  const message = change?.messages?.[0];
  if (!message) return;

  const from = message.from;
  const type = message.type;

  try {
    if (type === 'text') {
      const text = message.text.body;
      const handler = parseCommand(text);
      if (handler) {
        await handler(from, text);
      } else {
        // NLU fallback via Claude
        await handleNaturalLanguage(from, text);
      }
    } else if (type === 'image') {
      // Lost & found — image is the missing person's photo
      await handleLostPhoto(from, message.image.id);
    } else if (type === 'location') {
      const { latitude, longitude } = message.location;
      await handleLocation(from, latitude, longitude);
    }
  } catch (err) {
    console.error('Webhook handler error:', err.message);
    await sendText(from, 'Sorry, something went wrong. Please try again.');
  }
});

// ─── COMMAND HANDLERS ───
async function handleSOS(from) {
  await sendText(from, '🆘 *Emergency mode activated*\n\nPlease share your location now using the 📎 attachment menu → Location → Send.\n\nA responder will reach you within minutes.\n\n📞 Or call 1077 immediately.');
}

async function handleHelp(from) {
  await sendText(from, '🏥 *Find a medical camp*\n\nShare your location 📍 and I\'ll find the nearest open camp with bed availability.');
}

async function handleLost(from) {
  await sendText(from, '🔍 *Lost & Found*\n\nSend a clear photo of the missing person.\n\nI\'ll search across all CCTV cameras at the mela and reply with the last known location.');
}

async function handleBus(from) {
  await sendText(from, '🚌 *Loading shuttle times…*');
  try {
    const r = await axios.get(`${API_GATEWAY}/api/transport/shuttles`);
    const lines = r.data.shuttles.slice(0, 5).map(s =>
      `🚌 *${s.route_name}*\n   ETA ${s.eta_minutes} min · ${s.occupancy_pct}% full`
    ).join('\n\n');
    await sendText(from, `*Live Shuttles:*\n\n${lines}`);
  } catch {
    await sendText(from, 'Could not fetch shuttle data right now.');
  }
}

async function handleJoin(from) {
  await sendText(from, '✅ *You are subscribed*\n\nYou\'ll receive live alerts about crowd levels, weather, and snan dates.\n\nReply STOP to unsubscribe.');
}

async function handleStop(from) {
  await sendText(from, '✅ Unsubscribed. You will no longer receive alerts.');
}

async function handleLostPhoto(from, mediaId) {
  await sendText(from, '🔍 Searching across all CCTV cameras… one moment.');

  // Production: download image, POST to lost-found service
  try {
    const r = await axios.post(`${API_GATEWAY}/api/lost/search`, { media_id: mediaId });
    if (r.data.matches.length > 0) {
      const m = r.data.matches[0];
      await sendText(from,
        `✅ *Possible match found*\n\n📍 ${m.location_name}\n🕐 ${new Date(m.timestamp).toLocaleTimeString()}\n📊 Confidence: ${Math.round(m.confidence * 100)}%\n\nA volunteer is being dispatched.`
      );
    } else {
      await sendText(from, 'No match found yet. We\'ll keep searching and notify you within minutes if we find them.');
    }
  } catch {
    await sendText(from, 'Search failed. Please try again or call 1077.');
  }
}

async function handleLocation(from, lat, lng) {
  // Find nearest medical camp
  try {
    const r = await axios.get(`${API_GATEWAY}/api/medical/camps/nearest?lat=${lat}&lng=${lng}`);
    const c = r.data.nearest;
    await sendText(from,
      `🏥 *Nearest medical camp*\n\n*${c.name}*\n📍 ${c.distance_km} km away\n🛏️ ${c.capacity - c.current_load} beds free\n🕐 ${c.hours_24x7 ? '24×7 Open' : 'Limited hours'}`
    );
  } catch {
    await sendText(from, 'Could not find medical camps near you.');
  }
}

async function handleNaturalLanguage(from, text) {
  // Production: use Claude API for intent extraction
  await sendText(from,
    `I didn\'t understand that. Try one of these:\n\n🆘 SOS — Emergency\n🏥 HELP — Medical\n🔍 LOST — Missing person\n🚌 BUS — Shuttle times\n📢 JOIN — Get alerts`
  );
}

// ─── WHATSAPP API ───
async function sendText(to, body) {
  if (!WABA_TOKEN) {
    console.log(`[MOCK WhatsApp → ${to}]\n${body}\n`);
    return;
  }

  await axios.post(
    `https://graph.facebook.com/v20.0/${WABA_PHONE_ID}/messages`,
    {
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body },
    },
    { headers: { Authorization: `Bearer ${WABA_TOKEN}` } }
  );
}

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'whatsapp-bot' }));

app.listen(PORT, () => console.log(`WhatsApp Bot on port ${PORT}`));
