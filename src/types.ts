export type AppView = 'studio' | 'voice' | 'storyboard' | 'projects' | 'blueprint';

export type VisualStyle =
  | 'Cinematic'
  | '3D Render'
  | 'Documentary'
  | 'Motion Graphics'
  | '2D Illustration'
  | 'Realistic';

export type VideoLanguage = 'Hinglish' | 'Hindi' | 'English' | 'Spanish' | 'French' | 'German' | 'Japanese';

export type AspectRatio = '16:9' | '9:16' | '1:1';

export type CameraMotion = 'zoom-in' | 'pan-right' | 'zoom-out';

export type VoiceGender = 'Male' | 'Female' | 'Neutral';
export type VoiceAgeRange = 'Child' | 'Teen' | 'Young Adult' | 'Middle-aged' | 'Senior';
export type VoiceAccent =
  | 'Indian (Hinglish)'
  | 'Indian (Hindi)'
  | 'South Indian'
  | 'North Indian'
  | 'American'
  | 'British'
  | 'Australian';

export type SpeakingStyle =
  | 'Natural conversational'
  | 'Professional'
  | 'Energetic'
  | 'Calm'
  | 'Storytelling'
  | 'Motivational'
  | 'News-style';

export type EmotionTone =
  | 'Confident'
  | 'Happy'
  | 'Serious'
  | 'Excited'
  | 'Empathetic'
  | 'Curious'
  | 'Soft';

export type TTSProvider =
  | 'Gemini 3.8 TTS'
  | 'ElevenLabs'
  | 'Cartesia Sonic'
  | 'PlayHT'
  | 'Azure Neural'
  | 'OpenAI TTS';

export type GeminiVoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

export interface VoiceProfile {
  id: string;
  label: string;
  speakerName: string;
  geminiVoice: GeminiVoiceName;
  provider: TTSProvider;
  gender: VoiceGender;
  ageRange: VoiceAgeRange;
  accent: VoiceAccent;
  speakingStyle: SpeakingStyle;
  emotion: EmotionTone;
  speed: number;
  pitch: number;
  customPersona: string;
  isCloned?: boolean;
  clonedFileName?: string;
}

export interface VideoInputConfig {
  topic: string;
  mode: 'simple' | 'advanced';
  targetAudience: string;
  videoLengthSeconds: number;
  style: VisualStyle;
  language: VideoLanguage;
  tone: string;
  aspectRatio: AspectRatio;
  musicPreference: string;
  brandName: string;
  brandColor: string;
  brandLogoUrl: string;
  referenceNotes: string;
  speakerMode: 'single' | 'multi';
  autoDucking: boolean;
  dynamicCaptions: boolean;
  resolution: '1080p' | '4K';
}

export interface SceneItem {
  id: string;
  index: number;
  headline: string;
  speaker: string;
  durationSec: number;
  emotion: string;
  pauseCue: string;
  narration: string;
  visualPrompt: string;
  cameraMotion: CameraMotion;
  transition: string;
  emphasisWords: string[];
  visualUrl: string;
  audioDataUrl?: string;
  audioModel?: string;
  audioDurationSec?: number;
}

export interface SeoPackage {
  title: string;
  description: string;
  hashtags: string[];
  thumbnailHeadline: string;
  thumbnailConcept: string;
}

export interface VideoProject {
  id: string;
  title: string;
  hookLine: string;
  summary: string;
  characterBible: string;
  estimatedMusicBpm: number;
  createdAt: string;
  updatedAt: string;
  creditsUsed: number;
  input: VideoInputConfig;
  speakers: VoiceProfile[];
  scenes: SceneItem[];
  seo: SeoPackage;
}

export interface CreditTransaction {
  id: string;
  timestamp: string;
  label: string;
  delta: number;
  projectTitle: string;
}
