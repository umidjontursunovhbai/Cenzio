# Cenzio voice Worker

Cloudflare Worker that turns recorded speech into text through ElevenLabs speech-to-text, and a voice transcript into review-only expense drafts through OpenRouter. The provider keys are Worker secrets; the iOS app holds no credential. Nothing is stored or logged.

API:

- `POST /v1/transcribe`: body is the raw recording (`Content-Type` one of `audio/mp4`, `audio/m4a`, `audio/x-m4a`, `audio/aac`, `audio/wav`, `audio/mpeg`, at most 3 MB). Returns `{ "text": "...", "language": "uzb" }`. The language is auto-detected; the model is `STT_MODEL` in `wrangler.toml`. Errors: 415 wrong type, 413 too large, 400 empty, 429 rate limit, 502 provider failed, 503 `not_configured` when `ELEVENLABS_API_KEY` is missing.
- `POST /v1/drafts` (same request and response as the old `mcp-server` `/v1/drafts`, without the bearer token).
- `GET /health`.

Secrets: `OPENROUTER_API_KEY`, `ELEVENLABS_API_KEY`.

## Deploy

```bash
cd voice-worker
npx wrangler login
npx wrangler deploy
npx wrangler secret put OPENROUTER_API_KEY
```

Adding speech-to-text to an existing deploy:

```bash
cd voice-worker
npx wrangler secret put ELEVENLABS_API_KEY
npx wrangler deploy
```

Local test: put the keys in `voice-worker/.dev.vars` (gitignored, never commit it), then `npx wrangler dev`.

Deployed at `https://cenzio-voice.cenzio.workers.dev`, set in `VoiceAPI.endpoint` in `SmartSpend/Integrations/VoiceConnection.swift`.

## Cost protection

- Each client IP gets at most 10 requests a minute (`BURST` binding in `wrangler.toml`).
- Set a monthly **credit limit on the OpenRouter key** (openrouter.ai → Keys). This is the hard cap on spend.
- Set a **credit quota on the ElevenLabs key** (elevenlabs.io → API keys). Recordings are capped at 3 MB.
- The endpoint is public; anyone who finds the URL can call it within these limits. App Attest verification is the next step if abuse appears.
