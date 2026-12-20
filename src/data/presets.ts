import {
  CreditTransaction,
  EmotionTone,
  GeminiVoiceName,
  SpeakingStyle,
  TTSProvider,
  VideoInputConfig,
  VideoLanguage,
  VideoProject,
  VisualStyle,
  VoiceAccent,
  VoiceAgeRange,
  VoiceGender,
  VoiceProfile,
} from '../types';

export const STYLE_ASSETS: Record<VisualStyle, { url: string; label: string; description: string }> = {
  Cinematic: {
    url: '/src/assets/images/style_cinematic_hero_1797789529807.jpg',
    label: 'Cinematic',
    description: 'Anamorphic depth, golden-hour contrast, 35mm grain',
  },
  '3D Render': {
    url: '/src/assets/images/style_3d_scene_1797789529180.jpg',
    label: '3D Render',
    description: 'Sculpted architectural forms, volumetric studio light',
  },
  Documentary: {
    url: '/src/assets/images/style_documentary_scene_1797789530481.jpg',
    label: 'Documentary',
    description: 'Editorial Leica 35mm framing, intimate key lighting',
  },
  'Motion Graphics': {
    url: '/src/assets/images/style_motion_graphics_1797789530434.jpg',
    label: 'Motion Graphics',
    description: 'Precision layered planes, geometric trajectory lines',
  },
  '2D Illustration': {
    url: '/src/assets/images/style_2d_illustration_1797789531804.jpg',
    label: '2D Illustration',
    description: 'Editorial gouache & ink plates, matte texture finish',
  },
  Realistic: {
    url: '/src/assets/images/style_documentary_scene_1797789530481.jpg',
    label: 'Realistic',
    description: 'Natural skin tones, authentic handheld lens feel',
  },
};

export const STYLE_SEQUENCE_URLS = [
  '/src/assets/images/style_cinematic_hero_1797789529807.jpg',
  '/src/assets/images/style_documentary_scene_1797789530481.jpg',
  '/src/assets/images/style_motion_graphics_1797789530434.jpg',
  '/src/assets/images/style_3d_scene_1797789529180.jpg',
  '/src/assets/images/style_2d_illustration_1797789531804.jpg',
];

export const LANGUAGES: VideoLanguage[] = [
  'Hinglish',
  'Hindi',
  'English',
  'Spanish',
  'French',
  'German',
  'Japanese',
];

export const GENDERS: VoiceGender[] = ['Male', 'Female', 'Neutral'];
export const AGE_RANGES: VoiceAgeRange[] = ['Child', 'Teen', 'Young Adult', 'Middle-aged', 'Senior'];
export const ACCENTS: VoiceAccent[] = [
  'Indian (Hinglish)',
  'Indian (Hindi)',
  'South Indian',
  'North Indian',
  'American',
  'British',
  'Australian',
];
export const SPEAKING_STYLES: SpeakingStyle[] = [
  'Natural conversational',
  'Professional',
  'Energetic',
  'Calm',
  'Storytelling',
  'Motivational',
  'News-style',
];
export const EMOTION_TONES: EmotionTone[] = [
  'Confident',
  'Happy',
  'Serious',
  'Excited',
  'Empathetic',
  'Curious',
  'Soft',
];

export const TTS_PROVIDERS: {
  name: TTSProvider;
  role: string;
  latency: string;
  strength: string;
  liveHere: boolean;
}[] = [
  {
    name: 'Gemini 3.8 TTS',
    role: 'Live Studio Synthesis',
    latency: '320 ms TTFB',
    strength: 'Native multi-speaker screenplay & breath cues (<breath>, |mhm|)',
    liveHere: true,
  },
  {
    name: 'ElevenLabs',
    role: 'Primary Production Tier',
    latency: '280 ms Flash v2.5',
    strength: 'Industry-leading emotional nuance, Hindi/Hinglish & instant cloning',
    liveHere: false,
  },
  {
    name: 'Cartesia Sonic',
    role: 'Ultra-Low Latency Tier',
    latency: '95 ms Streaming',
    strength: 'Fast draft previews, batch renders & expressive cadence control',
    liveHere: false,
  },
  {
    name: 'PlayHT',
    role: 'Multi-Dialogue Fallback',
    latency: '390 ms',
    strength: 'Long-form conversational consistency & podcast dual-cast',
    liveHere: false,
  },
  {
    name: 'Azure Neural',
    role: 'Enterprise Regional',
    latency: '210 ms',
    strength: 'Dense Indian regional languages (Tamil, Telugu, Marathi, Bengali)',
    liveHere: false,
  },
  {
    name: 'OpenAI TTS',
    role: 'Economy Narration',
    latency: '340 ms',
    strength: 'Predictable cost for rapid educational explainers',
    liveHere: false,
  },
];

export const GEMINI_VOICE_CATALOG: {
  id: GeminiVoiceName;
  name: string;
  timbre: string;
  bestFor: string;
  gender: VoiceGender;
}[] = [
  {
    id: 'Kore',
    name: 'Kore',
    timbre: 'Warm, articulate, balanced mid-range',
    bestFor: 'Explainers, brand documentaries & crisp Hindi/English narration',
    gender: 'Female',
  },
  {
    id: 'Puck',
    name: 'Puck',
    timbre: 'Bright, nimble, energetic lift',
    bestFor: 'YouTube Shorts, startup stories & dynamic podcast hosting',
    gender: 'Male',
  },
  {
    id: 'Charon',
    name: 'Charon',
    timbre: 'Deep, grounded, documentary gravitas',
    bestFor: 'History essays, finance breakdowns & serious investigative pieces',
    gender: 'Male',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    timbre: 'Confident, resonant, punchy delivery',
    bestFor: 'Motivational reels, sports recaps & product launches',
    gender: 'Male',
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    timbre: 'Clear, empathetic, calm storytelling',
    bestFor: 'Wellness guides, thoughtful essays & guest co-host voices',
    gender: 'Neutral',
  },
];

export const DEFAULT_SPEAKERS: VoiceProfile[] = [
  {
    id: 'spk-host',
    label: 'Lead Narrator / Host',
    speakerName: 'Aarav',
    geminiVoice: 'Charon',
    provider: 'Gemini 3.8 TTS',
    gender: 'Male',
    ageRange: 'Young Adult',
    accent: 'Indian (Hinglish)',
    speakingStyle: 'Storytelling',
    emotion: 'Confident',
    speed: 1.0,
    pitch: 0,
    customPersona: 'Warm documentary host with measured pacing and clear Hindi-English diction.',
  },
  {
    id: 'spk-guest',
    label: 'Co-Host / Guest',
    speakerName: 'Meera',
    geminiVoice: 'Kore',
    provider: 'Gemini 3.8 TTS',
    gender: 'Female',
    ageRange: 'Young Adult',
    accent: 'Indian (Hinglish)',
    speakingStyle: 'Natural conversational',
    emotion: 'Curious',
    speed: 1.02,
    pitch: 1,
    customPersona: 'Insightful tech journalist asking sharp questions with natural warmth.',
  },
  {
    id: 'spk-expert',
    label: 'Third Speaker / Analyst',
    speakerName: 'Kabir',
    geminiVoice: 'Fenrir',
    provider: 'Gemini 3.8 TTS',
    gender: 'Male',
    ageRange: 'Middle-aged',
    accent: 'North Indian',
    speakingStyle: 'Professional',
    emotion: 'Serious',
    speed: 0.96,
    pitch: -1,
    customPersona: 'Veteran industry analyst delivering concise, high-authority takeaways.',
  },
];

export const DEFAULT_INPUT: VideoInputConfig = {
  topic: 'India ke solar megacities 2035 tak kaise bijli, transport aur real estate ko completely transform kar denge',
  mode: 'simple',
  targetAudience: 'Indian tech-curious YouTube viewers (18-35)',
  videoLengthSeconds: 60,
  style: 'Cinematic',
  language: 'Hinglish',
  tone: 'Engaging documentary storytelling',
  aspectRatio: '16:9',
  musicPreference: 'Subtle ambient cinematic underscore',
  brandName: 'AutoReel Originals',
  brandColor: '#E05A2B',
  brandLogoUrl: '',
  referenceNotes: 'Maintain warm golden-hour rim lighting, architectural precision, and sandstone + glass tones across every frame.',
  speakerMode: 'single',
  autoDucking: true,
  dynamicCaptions: true,
  resolution: '1080p',
};

export const INITIAL_PROJECTS: VideoProject[] = [
  {
    id: 'proj-solar-2035',
    title: 'Solar Cities 2035: India ka Next Energy Leap',
    hookLine: 'Socho ek aisa shahar jahan har building ki deewar bijli banati hai.',
    summary:
      'A 5-scene cinematic Hinglish explainer unpacking how solar-integrated architecture, electric transit, and microgrids are reshaping Indian metros.',
    characterBible:
      'Recurring visual motif: warm sandstone & low-iron glass towers under amber dusk light, shot on 35mm anamorphic lens, deep slate shadows with restrained #E05A2B amber highlights.',
    estimatedMusicBpm: 94,
    createdAt: '2026-12-19T14:20:00Z',
    updatedAt: '2026-12-19T16:45:00Z',
    creditsUsed: 42,
    input: DEFAULT_INPUT,
    speakers: DEFAULT_SPEAKERS,
    seo: {
      title: 'India ki Solar Megacities 2035 — Future Energy Documentary',
      description:
        'Discover how building-integrated solar panels, elevated electric transit, and AI-balanced microgrids are turning Indian cities into net-positive power generators by 2035.',
      hashtags: [
        '#SolarIndia',
        '#FutureCities',
        '#CleanTech',
        '#HinglishDocumentary',
        '#AutoReel',
        '#Sustainability',
        '#SmartCities2035',
      ],
      thumbnailHeadline: 'INDIA 2035',
      thumbnailConcept:
        'Golden-hour aerial split showing dusty skyline transforming into glowing solar sandstone towers with high-contrast bold headline.',
    },
    scenes: [
      {
        id: 'sc-1',
        index: 1,
        headline: 'The Opening Hook',
        speaker: 'Aarav',
        durationSec: 11,
        emotion: 'Curious',
        pauseCue: 'Short breath before "jahan har building"',
        narration:
          'Socho ek aisa shahar jahan koi power plant nahi hai. <breath> Phir bhi har metro, har ghar, aur har street light poori raat chamakti hai.',
        visualPrompt:
          'Wide anamorphic aerial dusk shot of futuristic Indian sandstone-and-glass solar skyscrapers with elevated electric trains weaving beneath amber light.',
        cameraMotion: 'zoom-in',
        transition: 'Crossfade',
        emphasisWords: ['power plant', 'har ghar', 'poori raat'],
        visualUrl: '/src/assets/images/style_cinematic_hero_1797789529807.jpg',
      },
      {
        id: 'sc-2',
        index: 2,
        headline: 'Inside the Voice & Grid Shift',
        speaker: 'Aarav',
        durationSec: 12,
        emotion: 'Confident',
        pauseCue: 'Crisp beat after "actually game-changer"',
        narration:
          'Is shift ke peeche sirf saste solar panels nahi hain. Asli game-changer hai microgrid intelligence — jo real-time mein demand predict karke bijli shift karta hai.',
        visualPrompt:
          'Documentary close-up of an Indian urban architect inside a warm wood-paneled studio explaining clean energy grids into a broadcast microphone.',
        cameraMotion: 'pan-right',
        transition: 'Match Cut',
        emphasisWords: ['game-changer', 'microgrid', 'real-time'],
        visualUrl: '/src/assets/images/style_documentary_scene_1797789530481.jpg',
      },
      {
        id: 'sc-3',
        index: 3,
        headline: 'How Energy Flows at Scale',
        speaker: 'Aarav',
        durationSec: 13,
        emotion: 'Serious',
        pauseCue: 'Emphasize numbers slightly slower',
        narration:
          'Dopahar ke peak hours mein extra solar power seedha underground battery banks aur EV hubs ko charge karti hai. Raat ko wahi energy city ko smooth rakhti hai.',
        visualPrompt:
          'Minimalist dark-slate motion graphics diagram with warm amber light arcs connecting translucent geometric city frames converging at horizon.',
        cameraMotion: 'zoom-out',
        transition: 'Crossfade',
        emphasisWords: ['peak hours', 'battery banks', 'EV hubs'],
        visualUrl: '/src/assets/images/style_motion_graphics_1797789530434.jpg',
      },
      {
        id: 'sc-4',
        index: 4,
        headline: 'Silent Urban Design',
        speaker: 'Aarav',
        durationSec: 12,
        emotion: 'Calm',
        pauseCue: 'Soften volume slightly on final clause',
        narration:
          'Sabse surprising change? Shor aur pollution kam hone ke baad cities zyada human-friendly, cooler, aur architecturally timeless lagne lagengi.',
        visualPrompt:
          'High-craft 3D render of brushed obsidian acoustic wave panels suspended inside a quiet brutalist gallery lit by warm volumetric rim rays.',
        cameraMotion: 'zoom-in',
        transition: 'Dissolve',
        emphasisWords: ['surprising', 'human-friendly', 'timeless'],
        visualUrl: '/src/assets/images/style_3d_scene_1797789529180.jpg',
      },
      {
        id: 'sc-5',
        index: 5,
        headline: 'Coastal Night Closing',
        speaker: 'Aarav',
        durationSec: 12,
        emotion: 'Excited',
        pauseCue: 'Build energy gently to final question',
        narration:
          'Toh sawaal yeh nahi hai ki India ka future solar hoga ya nahi — sawaal yeh hai ki aapka shahar pehle tayyar hoga ya baad mein?',
        visualPrompt:
          'Editorial gouache night illustration of Mumbai coastal bridge glowing with amber transit lines beneath a deep slate Arabian Sea sky.',
        cameraMotion: 'pan-right',
        transition: 'Dip to Black',
        emphasisWords: ['India ka future', 'aapka shahar', 'pehle'],
        visualUrl: '/src/assets/images/style_2d_illustration_1797789531804.jpg',
      },
    ],
  },
];

export const INITIAL_CREDITS = 500;

export const INITIAL_TRANSACTIONS: CreditTransaction[] = [
  {
    id: 'tx-1',
    timestamp: '2026-12-19T14:20:00Z',
    label: 'Initial Studio Grant',
    delta: 542,
    projectTitle: 'Account Welcome',
  },
  {
    id: 'tx-2',
    timestamp: '2026-12-19T16:45:00Z',
    label: 'Script + Voice + Storyboard Package',
    delta: -42,
    projectTitle: 'Solar Cities 2035',
  },
];

export const QUICK_TOPIC_PRESETS = [
  'UPI ne duniya bhar ke fintech systems ko kaise shock kar diya — 60s Hinglish breakdown',
  'Why Tokyo night trains run with near-zero delay: an engineering documentary',
  '3 psychological habits jo top founders subah ke pehle 45 minutes mein follow karte hain',
  'Host + Guest podcast reel: Will AI voices replace human audiobook narrators by 2028?',
];

export function estimateCredits(config: VideoInputConfig): {
  script: number;
  voice: number;
  visuals: number;
  render: number;
  total: number;
} {
  const scenes = Math.max(3, Math.round(config.videoLengthSeconds / 12));
  const script = 6;
  const voice = Math.ceil((config.videoLengthSeconds / 15) * (config.speakerMode === 'multi' ? 5 : 3));
  const visuals = scenes * (config.style === '3D Render' || config.style === 'Cinematic' ? 4 : 3);
  const render = config.resolution === '4K' ? 14 : 6;
  return {
    script,
    voice,
    visuals,
    render,
    total: script + voice + visuals + render,
  };
}
