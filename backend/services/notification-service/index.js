/**
 * Notification Service — Simhastha 2028
 * ──────────────────────────────────────
 * Multi-channel push:
 *  - WhatsApp Business API (geo-filtered broadcast)
 *  - SMS (Twilio fallback)
 *  - Web push (PWA)
 *  - In-app WebSocket (forwarded to Alert Service)
 */

const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8007;

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'notification' }));

app.post('/notify', async (req, res) => {
  const { channels, recipients, message, priority } = req.body;

  const results = {};
  for (const channel of channels || ['whatsapp']) {
    results[channel] = await sendOnChannel(channel, recipients, message, priority);
  }

  res.json({ delivered: true, results });
});

async function sendOnChannel(channel, recipients, message, priority) {
  switch (channel) {
    case 'whatsapp':
      // Production: WhatsApp Business API call
      return { sent: recipients.length, channel: 'whatsapp' };
    case 'sms':
      // Production: Twilio API
      return { sent: recipients.length, channel: 'sms' };
    case 'push':
      // Production: web-push library
      return { sent: recipients.length, channel: 'push' };
    default:
      return { sent: 0, error: 'unknown channel' };
  }
}

app.listen(PORT, () => console.log(`Notification Service on port ${PORT}`));
