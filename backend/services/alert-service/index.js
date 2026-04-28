/**
 * Alert Service — Simhastha 2028
 * ────────────────────────────────
 * Consumes alerts from Kafka, fans out to:
 *  - WebSocket (live app push)
 *  - WhatsApp Business API (broadcast lists, geo-filtered)
 *  - SMS (Twilio fallback for non-WhatsApp users)
 *
 * Tech: Express + Socket.io + KafkaJS
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Kafka } = require('kafkajs');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.json());

const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const PORT = process.env.PORT || 8002;

// ─── KAFKA CONSUMER ───
const kafka = new Kafka({
  clientId: 'alert-service',
  brokers: KAFKA_BROKERS,
});

const consumer = kafka.consumer({ groupId: 'alert-service-group' });

async function startConsumer() {
  try {
    await consumer.connect();
    await consumer.subscribe({ topic: 'crowd.alerts', fromBeginning: false });
    await consumer.subscribe({ topic: 'medical.alerts', fromBeginning: false });
    await consumer.subscribe({ topic: 'weather.alerts', fromBeginning: false });

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        const alert = JSON.parse(message.value.toString());
        console.log(`[${topic}]`, alert);
        await handleAlert(alert);
      },
    });
  } catch (err) {
    console.error('Kafka consumer error:', err.message);
    console.log('Running in standalone mode (no Kafka)');
  }
}

// ─── ALERT HANDLER ───
async function handleAlert(alert) {
  // 1. Push to all connected WebSocket clients in geo-radius
  io.emit('alert', alert);

  // 2. Send WhatsApp broadcast (production)
  if (alert.severity === 'critical' || alert.status === 'critical') {
    await sendWhatsAppBroadcast(alert);
  }

  // 3. SMS for non-WhatsApp users (production)
  // await sendSMS(alert);
}

async function sendWhatsAppBroadcast(alert) {
  // Production: call WhatsApp Business API
  console.log('WhatsApp broadcast:', alert);
}

// ─── REST ENDPOINTS ───
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'alert-service' }));

app.post('/alerts', async (req, res) => {
  const alert = req.body;
  await handleAlert(alert);
  res.json({ delivered: true });
});

app.get('/alerts/active', (_, res) => {
  // Production: return last 50 alerts from Redis
  res.json({ alerts: [] });
});

// ─── WEBSOCKET ───
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('subscribe_geo', ({ lat, lng, radius_km }) => {
    socket.join(`geo:${Math.round(lat)}:${Math.round(lng)}`);
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// ─── START ───
server.listen(PORT, () => {
  console.log(`Alert Service running on port ${PORT}`);
  startConsumer();
});
