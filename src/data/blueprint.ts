export interface FeaturePriorityItem {
  feature: string;
  phase: 'MVP' | 'Phase 2' | 'Phase 3';
  domain: 'Input' | 'Voice' | 'Pipeline' | 'Editor' | 'Growth';
  effort: 'Low' | 'Medium' | 'High';
  notes: string;
}

export interface TechStackRow {
  layer: string;
  primary: string;
  alternative: string;
  justification: string;
}

export interface RiskRow {
  risk: string;
  severity: 'High' | 'Medium';
  impact: string;
  mitigation: string;
}

export const PRD_CONTENT = {
  vision:
    'AutoReel (Topic2Video) turns a single natural-language topic into a publish-ready, faceless video with human-grade emotion-aware voiceover, locked visual consistency, dynamic word-highlighted captions, and sidechain-ducked background music — cutting production time from 8 hours to under 4 minutes.',
  targetUsers: [
    {
      persona: 'Faceless YouTube & Reels Creators',
      pain: 'Spending 3–6 hours stitching ElevenLabs audio, stock B-roll, CapCut captions, and thumbnails per upload.',
      win: 'One prompt → editable scene timeline → 1080p/4K MP4 with SEO bundle ready to publish.',
    },
    {
      persona: 'Indian EdTech & Finfluencers',
      pain: 'Robotic TTS fails miserably on Hinglish code-switching (Hindi syntax + English jargon) and regional accents.',
      win: 'Accent-aware Hinglish/Hindi voice routing with natural breathing, pause markers, and word-level timing.',
    },
    {
      persona: 'Agencies & Brand Marketing Teams',
      pain: 'Need multi-speaker explainer formats (host + guest) that respect brand palette, logo, and tone consistency.',
      win: 'Saved brand kits, multi-speaker casting, and single-scene re-render without regenerating the entire video.',
    },
  ],
  coreKPIs: [
    { metric: 'Time to First Preview', target: '< 18 sec', context: 'Script + Paragraph 1 voice sample audible before heavy visual spend' },
    { metric: 'Word-Caption Sync Drift', target: '< 40 ms', context: 'Achieved via forced alignment (WhisperX) or native TTS timestamps' },
    { metric: 'Voice Naturalness MOS', target: '>= 4.3 / 5.0', context: 'Evaluated monthly on Hindi, Hinglish, and Indian-English blind tests' },
    { metric: 'End-to-End 60s Render', target: '< 150 sec', context: 'Parallelized scene TTS + image generation + distributed FFmpeg/Remotion' },
    { metric: 'Cost per 60s Video', target: '<= $0.42', context: 'Blended LLM + TTS + image gen + R2 egress with credit margin >= 68%' },
  ],
  nonFunctional: [
    'Idempotent async jobs: restarting a worker resumes from the last completed scene stage instead of re-billing TTS/visual calls.',
    'Signed temporary URLs (15 min TTL) on Cloudflare R2 / S3 with zero public bucket exposure for cloned voice samples.',
    'Explicit biometric consent ledger & watermarks required before activating any custom voice clone.',
    'Strict credit reservation (hold → settle → refund delta on partial failure) inside PostgreSQL transactions.',
  ],
};

export const USER_FLOW_STEPS = [
  {
    step: '01',
    title: 'Topic Brief & Mode Toggle',
    detail:
      'User enters a prompt in Simple Mode or expands Advanced Mode for audience, length (20s–5m), visual style, language (Hindi/Hinglish/English), aspect ratio, brand colors, logo, and reference images.',
  },
  {
    step: '02',
    title: 'Voice Casting & Live Audition',
    detail:
      'User picks Gender, Age, Accent, Speaking Style, Emotion, Speed/Pitch, and Single vs. Multi-Speaker cast. User auditions the opening hook paragraph with real TTS audio before spending full render credits.',
  },
  {
    step: '03',
    title: 'Script & Scene Blueprint',
    detail:
      'LLM generates structured JSON: hook, scene-by-scene narration, emotion/pause cues, camera motions, transitions, character consistency bible, and SEO package. User can edit any line before media generation.',
  },
  {
    step: '04',
    title: 'Parallel Asset Synthesis',
    detail:
      'Queue workers fan out per scene: TTS audio + word-level alignment timestamps run in parallel with seed-locked visual generation and background music track selection/ducking curve creation.',
  },
  {
    step: '05',
    title: 'Scene-by-Scene Studio Review',
    detail:
      'Interactive storyboard player previews synced voice, motion, captions, and auto-ducked music. User can rewrite or re-voice a single scene without re-rendering untouched scenes.',
  },
  {
    step: '06',
    title: 'Final Assembly & Export',
    detail:
      'Remotion + FFmpeg composes frame-accurate 1080p/4K MP4 with sidechain ducking (-14 LUFS loudness normalized), burns/exports SRT captions, auto-generates thumbnail PNG, and archives project history.',
  },
];

export const FEATURE_PRIORITY_MATRIX: FeaturePriorityItem[] = [
  { feature: 'Simple & Advanced Topic Input Form', phase: 'MVP', domain: 'Input', effort: 'Low', notes: 'Length, style, language, tone, aspect ratio, music mood' },
  { feature: 'Structured Scene-by-Scene AI Scriptwriter', phase: 'MVP', domain: 'Pipeline', effort: 'Medium', notes: 'Emotion tags, pause cues, camera motion & visual bible JSON' },
  { feature: 'Voice Selector + Live Sample Audition', phase: 'MVP', domain: 'Voice', effort: 'Medium', notes: 'Gender, age, accent, style, emotion, speed, pitch + Paragraph 1 preview' },
  { feature: 'Primary Hybrid TTS (ElevenLabs + Cartesia)', phase: 'MVP', domain: 'Voice', effort: 'Medium', notes: 'Provider adapter interface with automatic retry/fallback' },
  { feature: 'Scene-by-Scene Editor + Re-voice Single Scene', phase: 'MVP', domain: 'Editor', effort: 'Medium', notes: 'Avoids full job re-billing when editing one sentence' },
  { feature: 'Word-Level Dynamic Captions + Auto Ducking', phase: 'MVP', domain: 'Pipeline', effort: 'High', notes: 'FFmpeg sidechaincompress + WhisperX/native word timings' },
  { feature: 'Auto Thumbnail + SEO Title/Tags/SRT Export', phase: 'MVP', domain: 'Growth', effort: 'Low', notes: 'Immediate creator workflow payoff' },
  { feature: 'Credit Ledger & Project History', phase: 'MVP', domain: 'Growth', effort: 'Medium', notes: 'Atomic hold/commit credit transactions per render job' },
  { feature: 'Multi-Speaker Dialogue Casting (2–3 Voices)', phase: 'Phase 2', domain: 'Voice', effort: 'Medium', notes: 'Host + guest podcast format with cross-talk pacing' },
  { feature: 'Character & Style Consistency Lock', phase: 'Phase 2', domain: 'Pipeline', effort: 'High', notes: 'IP-Adapter / reference embeddings + shared seed ledger' },
  { feature: 'Brand Kit (Logo, Hex Colors, Fonts, Outro)', phase: 'Phase 2', domain: 'Input', effort: 'Low', notes: 'Reusable templates for agencies & channels' },
  { feature: 'Audio Denoise + Broadcast Loudness Chain', phase: 'Phase 2', domain: 'Voice', effort: 'Medium', notes: 'RNNoise / DeepFilterNet + EBU R128 -14 LUFS mastering' },
  { feature: 'Instant Voice Cloning (Consent-Gated)', phase: 'Phase 3', domain: 'Voice', effort: 'High', notes: 'Paid tier add-on with liveness verification + C2PA audio tag' },
  { feature: 'True Lip-Sync & AI Avatar Presenter Mode', phase: 'Phase 3', domain: 'Pipeline', effort: 'High', notes: 'MuseTalk / HeyGen-class audio-driven portrait animation' },
  { feature: 'Direct YouTube / Reels / TikTok Auto-Publish', phase: 'Phase 3', domain: 'Growth', effort: 'Medium', notes: 'OAuth scheduling + thumbnail A/B variant testing' },
  { feature: 'Team Workspaces, Approval Comments & API', phase: 'Phase 3', domain: 'Editor', effort: 'High', notes: 'Enterprise multi-seat rendering quotas & webhooks' },
];

export const TECH_STACK_MATRIX: TechStackRow[] = [
  {
    layer: 'Frontend Web App',
    primary: 'Next.js (App Router) + Tailwind CSS + shadcn/ui',
    alternative: 'React + Vite SPA (this prototype)',
    justification: 'SSR SEO landing pages, crisp server actions, accessible primitives, and fast media canvas rendering with Remotion Player.',
  },
  {
    layer: 'API & Orchestration',
    primary: 'FastAPI (Python) for AI/audio + Node.js for Remotion',
    alternative: 'Unified Node.js (Express/NestJS) + Python worker',
    justification: 'Python owns FFmpeg/WhisperX/librosa/DeepFilterNet ecosystems; Node.js runs Remotion headless Chromium renders cleanly.',
  },
  {
    layer: 'Async Job Queue',
    primary: 'BullMQ (Redis) or Temporal.io',
    alternative: 'Trigger.dev / Cloud Tasks',
    justification: 'Video generation takes 60–300s. Step-level retries, dead-letter queues, per-user concurrency limits, and webhook progress events.',
  },
  {
    layer: 'Primary TTS Stack',
    primary: 'ElevenLabs Flash/Multilingual v2 + Cartesia Sonic',
    alternative: 'Gemini 3.8 TTS (native multi-speaker) + Azure Neural',
    justification: 'ElevenLabs dominates Hinglish/emotional richness; Cartesia gives ~95ms previews; Azure fills deep regional Indian languages; Gemini TTS handles dual-speaker screenplay backchannels.',
  },
  {
    layer: 'Forced Alignment & DSP',
    primary: 'WhisperX + FFmpeg loudnorm + DeepFilterNet',
    alternative: 'Provider native char/word timestamps',
    justification: 'Guarantees <40ms word highlight precision even when switching TTS providers or mixing cloned audio.',
  },
  {
    layer: 'Visuals & Video Engine',
    primary: 'Remotion (React compositions) + FFmpeg',
    alternative: 'Shotstack / Editly',
    justification: 'Programmable kinetic captions, smooth Ken Burns easing, LUT grading, sidechain audio ducking, and deterministic 1080p/4K MP4 encoding.',
  },
  {
    layer: 'Database & Cache',
    primary: 'PostgreSQL (Supabase / Neon / Cloud SQL) + Redis',
    alternative: 'Firestore for real-time job feed',
    justification: 'ACID credit transactions, relational scene/speaker versioning, and fast Redis pub/sub for SSE progress streams.',
  },
  {
    layer: 'Object Storage & CDN',
    primary: 'Cloudflare R2 (S3-compatible)',
    alternative: 'AWS S3 + CloudFront',
    justification: 'Zero egress fees make high-bitrate 4K video previews and MP4 downloads dramatically cheaper at scale than S3.',
  },
];

export const DATABASE_SCHEMA_SQL = `-- Core PostgreSQL schema for AutoReel (Topic2Video)
-- Designed for ACID credit accounting, per-scene regeneration, and voice profile reuse.

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT UNIQUE NOT NULL,
  plan_tier       TEXT NOT NULL DEFAULT 'free', -- free | creator | pro | agency
  credit_balance  INTEGER NOT NULL DEFAULT 100 CHECK (credit_balance >= 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE voice_profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE, -- NULL = global catalog voice
  provider        TEXT NOT NULL, -- elevenlabs | cartesia | gemini_tts | azure | playht | openai
  provider_voice_id TEXT NOT NULL,
  display_name    TEXT NOT NULL,
  gender          TEXT NOT NULL, -- male | female | neutral
  age_range       TEXT NOT NULL, -- child | teen | young_adult | middle_aged | senior
  accent          TEXT NOT NULL, -- indian_hinglish | indian_hindi | south_indian | us | uk | au
  default_style   TEXT NOT NULL, -- storytelling | news | motivational | conversational
  is_cloned       BOOLEAN NOT NULL DEFAULT false,
  consent_doc_key TEXT,          -- R2 object key for biometric consent proof
  settings_json   JSONB NOT NULL DEFAULT '{}'::jsonb, -- stability, similarity, speed, pitch
  sample_audio_key TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  topic_prompt    TEXT NOT NULL,
  language        TEXT NOT NULL DEFAULT 'hinglish',
  visual_style    TEXT NOT NULL DEFAULT 'cinematic',
  aspect_ratio    TEXT NOT NULL DEFAULT '16:9',
  target_duration INTEGER NOT NULL DEFAULT 60,
  speaker_mode    TEXT NOT NULL DEFAULT 'single', -- single | multi
  character_bible TEXT,
  brand_kit_json  JSONB NOT NULL DEFAULT '{}'::jsonb,
  seo_json        JSONB NOT NULL DEFAULT '{}'::jsonb,
  status          TEXT NOT NULL DEFAULT 'draft', -- draft | rendering | ready | failed
  final_video_key TEXT,
  thumbnail_key   TEXT,
  srt_key         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE scenes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  scene_index     INTEGER NOT NULL,
  speaker_label   TEXT NOT NULL DEFAULT 'Narrator',
  voice_profile_id UUID REFERENCES voice_profiles(id),
  narration_text  TEXT NOT NULL,
  ssml_or_cue_text TEXT,        -- enriched with pauses, breath, emotion markers
  emotion_tag     TEXT NOT NULL DEFAULT 'confident',
  visual_prompt   TEXT NOT NULL,
  camera_motion   TEXT NOT NULL DEFAULT 'zoom-in',
  transition_out  TEXT NOT NULL DEFAULT 'crossfade',
  duration_ms     INTEGER,
  audio_key       TEXT,         -- R2 WAV/FLAC path for lossless assembly
  word_timings_json JSONB,      -- [{word, start_ms, end_ms, emphasis}]
  visual_key      TEXT,         -- R2 image/clip path
  version         INTEGER NOT NULL DEFAULT 1,
  UNIQUE(project_id, scene_index)
);

CREATE TABLE render_jobs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  scope           TEXT NOT NULL DEFAULT 'full', -- full | scene_voice | scene_visual | recompose
  target_scene_id UUID REFERENCES scenes(id),
  status          TEXT NOT NULL DEFAULT 'queued', -- queued | script | audio | visual | mux | done | failed
  progress_pct    INTEGER NOT NULL DEFAULT 0,
  credits_held    INTEGER NOT NULL DEFAULT 0,
  error_message   TEXT,
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ
);

CREATE TABLE credit_ledger (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id          UUID REFERENCES render_jobs(id),
  delta           INTEGER NOT NULL, -- positive grant / refund, negative charge
  reason          TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_scenes_project ON scenes(project_id, scene_index);
CREATE INDEX idx_jobs_status ON render_jobs(status, started_at);
CREATE INDEX idx_ledger_user ON credit_ledger(user_id, created_at DESC);`;

export const VOICE_PIPELINE_STAGES = [
  {
    code: 'V1',
    title: 'Prosody & Script Preprocessor',
    detail:
      'Normalizes Hinglish transliteration, currencies ("₹50 Cr" → "pachaas crore rupaye"), acronyms ("UPI" → "U-P-I"), inserts natural micro-pauses (180–450ms), breath cues (<breath>), and maps scene emotions to provider-specific style parameters.',
  },
  {
    code: 'V2',
    title: 'Smart Provider Router',
    detail:
      'Selects optimal TTS engine per language/tier: ElevenLabs Multilingual/Flash v2.5 for flagship Hindi/Hinglish/English emotion, Cartesia Sonic for <100ms draft previews, Gemini 3.8 TTS for multi-speaker screenplay backchannels, Azure Neural for regional Indic languages.',
  },
  {
    code: 'V3',
    title: 'Voice Consistency & Seed Lock',
    detail:
      'Persists previous_request_ids / speaker embedding hash across scenes of a long video (10–20 min) so timbre, pitch floor, and room presence stay identical from Scene 1 to Scene 40.',
  },
  {
    code: 'V4',
    title: 'Forced Alignment & Word Timings',
    detail:
      'Captures native provider character/word timings when available or passes rendered WAV through WhisperX forced alignment to emit millisecond-accurate JSON [{word, start_ms, end_ms}] for kinetic captions and lip-sync.',
  },
  {
    code: 'V5',
    title: 'DSP Polish & Sidechain Ducking',
    detail:
      'Applies subtle high-pass filter (80 Hz), optional DeepFilterNet denoise, gentle 3:1 compression, EBU R128 loudness normalization (-14 LUFS for YouTube/Reels), and FFmpeg sidechaincompress so background music dips -12 dB automatically whenever voice peaks.',
  },
];

export const RISKS_AND_SOLUTIONS: RiskRow[] = [
  {
    risk: 'Robotic Hinglish & Mispronounced Indian Names',
    severity: 'High',
    impact: 'Viewers immediately abandon faceless videos in the first 5 seconds if pronunciation feels unnatural.',
    mitigation: 'Build a custom Hinglish lexicon normalizer (numbers, acronyms, phonetic hints) + test blind MOS scores across ElevenLabs, Cartesia, and Gemini TTS before routing traffic.',
  },
  {
    risk: 'Character & Style Drift Between Scenes',
    severity: 'High',
    impact: 'Protagonist face, wardrobe, or lighting changes wildly from Scene 1 to Scene 6.',
    mitigation: 'Generate a canonical Character & Lens Bible first; enforce locked style tokens, reference image conditioning (IP-Adapter/Flux Redux), and shared color LUT during final grading.',
  },
  {
    risk: 'Voice Cloning Legal & Deepfake Abuse',
    severity: 'High',
    impact: 'Unauthorized cloning of celebrities or private individuals creates severe legal and platform ban risk.',
    mitigation: 'Require spoken randomized consent passphrase verification, acoustic watermark embedding, rate-limited paid-tier access, and instant takedown audit logs.',
  },
  {
    risk: 'Long Video Render Timeouts & Runaway Costs',
    severity: 'Medium',
    impact: 'A 5-minute 4K job can exceed HTTP timeouts or re-bill APIs on transient worker failure.',
    mitigation: 'Decouple every step onto BullMQ/Temporal with idempotent R2 caching per scene hash. Re-editing one line only re-runs that single scene’s TTS + final mux.',
  },
  {
    risk: 'Audio-Caption Sync Drift on Long Exports',
    severity: 'Medium',
    impact: 'Even 1% drift over 4 minutes shifts captions 2.4 seconds off speech.',
    mitigation: 'Concatenate lossless 24/48kHz PCM WAV stems (never MP3 frames) and derive global timeline offsets from exact decoded sample counts.',
  },
  {
    risk: 'Egress Bandwidth Bills at Scale',
    severity: 'Medium',
    impact: 'Serving thousands of 1080p/4K MP4 previews on AWS S3 rapidly destroys SaaS gross margins.',
    mitigation: 'Store final renders and stems on Cloudflare R2 (zero egress fee), transcode adaptive 480p studio proxy streams for in-browser editing, and reserve 4K download for finalized exports.',
  },
];

export const ROADMAP_PHASES = [
  {
    window: 'Months 1–2',
    label: 'MVP Launch — Voice-First Core',
    goals: [
      'Ship Simple + Advanced Topic2Video brief with Hinglish, Hindi & English presets',
      'Integrate ElevenLabs + Cartesia + Gemini TTS adapter with live hook preview',
      'Launch scene-by-scene editor with single-scene voice regeneration & dynamic word captions',
      'Deploy BullMQ + FFmpeg/Remotion worker pipeline to Cloudflare R2 with credit billing',
    ],
  },
  {
    window: 'Months 3–4',
    label: 'Phase 2 — Multi-Speaker & Brand Scale',
    goals: [
      'Host + Guest (2–3 speaker) screenplay mode with natural backchanneling and turn pacing',
      'Reference-locked character consistency and reusable Brand Kits (logo, fonts, hex colors)',
      'Automated EBU R128 mastering, DeepFilterNet denoise, and multi-track music stem ducking',
      'Creator template library (History Documentary, Finance Breakdown, Bedtime Story, News Reel)',
    ],
  },
  {
    window: 'Months 5–8',
    label: 'Phase 3 — Cloning, Avatars & Distribution',
    goals: [
      'Consent-verified instant voice cloning (paid creator & agency tier)',
      'Optional audio-driven presenter lip-sync and B-roll motion video clips (Veo/Omni Flash)',
      '1-click OAuth publishing to YouTube, Instagram Reels & Shorts with thumbnail A/B testing',
      'Public REST API + webhooks for bulk programmatic content agencies',
    ],
  },
];
