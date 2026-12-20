# AutoReel Studio

AutoReel Studio is a Vite + React front end with a Vercel Node.js API layer for topic-to-script generation, voice previews, scene rewrites, and storyboard editing.

## Current capabilities

- Create a structured script and scene-by-scene storyboard from a topic (Gemini key required).
- Generate single-speaker and multi-speaker voice previews (Gemini key required).
- Rewrite an individual scene (Gemini key required).
- Edit storyboard scenes, upload replacement images, and preview scene timing.
- Export subtitle files (SRT), project JSON, and thumbnail artwork.
- Save projects and demo-credit activity in the current browser's local storage.

## Important scope notes

- The current storyboard player is a preview/simulation; it is not an MP4 renderer.
- Visuals in the starter project are bundled sample images. Per-scene AI image/video generation is not implemented yet.
- Demo credits are local UI bookkeeping only. They are not money, billing, provider credits, or a server-enforced quota.
- Live AI features remain disabled until `GEMINI_API_KEY` is configured.

## Local development

```bash
npm install
npm run dev
```

The local server runs through `tsx server.ts`.

## Vercel deployment

The project is linked to Vercel and deploys from the `main` branch.

- Static front end: Vite build output in `dist/`
- Express API: `api/[...path].ts`
- Independent health endpoint: `/api/health`
- Express adapter probe: `/api/ping`
- Function region: Mumbai (`bom1`)

Set `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables for Production (and Preview if needed), then redeploy. Never put a real key in source control or a `VITE_*` variable.

## API routes

- `GET /api/health` — health and feature availability.
- `GET /api/ping` — confirms the Express serverless adapter is running.
- `POST /api/generate-script` — structured script generation.
- `POST /api/voice-preview` — voice preview audio.
- `POST /api/enhance-scene` — scene rewrite.

## Next engineering milestone

Implement per-scene image generation and a real video renderer/export pipeline (MP4 or browser-supported WebM), then run end-to-end tests with a configured Gemini key and a selected visual/video provider.
