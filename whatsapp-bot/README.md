# WhatsApp Bot — Simhastha 2028

A WhatsApp Business API bot that lets pilgrims access all platform features without installing the web app. Critical for low-end phone users and those without internet at the mela grounds (WhatsApp works on near-zero data).

## Supported Commands

| Command | Hindi | Function |
|---|---|---|
| `SOS` | `मदद` | Emergency, share location |
| `HELP` | `डॉक्टर` | Find nearest medical camp |
| `LOST` + photo | `खोया` + photo | AI face-search across CCTV |
| `BUS` | `बस` | Live shuttle times |
| `JOIN` | — | Subscribe to alerts |
| `STOP` | — | Unsubscribe |

Natural language messages (e.g., "where's the nearest hospital") are handled via Claude API intent extraction.

## Setup

1. Get WhatsApp Business API access (via Meta Cloud API)
2. Set environment variables:
   ```
   WABA_TOKEN=your_token
   WABA_PHONE_ID=your_phone_id
   CLAUDE_API_KEY=sk-ant-...
   ```
3. Configure webhook URL in Meta Developer Console: `https://your-domain.com/webhook`
4. Verify token: `simhastha_verify_2028`

## Templates

WhatsApp requires pre-approved message templates for outbound notifications. Templates in `templates/` directory cover:
- Crowd alert broadcasts
- SOS confirmation
- Lost person match found
- Snan reminder

## Local Testing

Without WABA credentials, the bot logs all outbound messages to console (mock mode).

```bash
npm install
WABA_TOKEN= node src/index.js
# Bot runs on port 8010
```

## Architecture

```
WhatsApp User → Meta Cloud API → /webhook
   → Command Parser → Microservice Call → Format Response → Send via WABA API
```
