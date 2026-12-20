import { readApiJson } from '../utils/api';
import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  Mic,
  Play,
  Square,
  Upload,
  Users,
  Volume2,
} from 'lucide-react';
import {
  ACCENTS,
  AGE_RANGES,
  EMOTION_TONES,
  GEMINI_VOICE_CATALOG,
  GENDERS,
  LANGUAGES,
  SPEAKING_STYLES,
  TTS_PROVIDERS,
} from '../data/presets';
import {
  EmotionTone,
  GeminiVoiceName,
  SpeakingStyle,
  TTSProvider,
  VideoLanguage,
  VoiceAccent,
  VoiceAgeRange,
  VoiceGender,
  VoiceProfile,
} from '../types';
import { base64ToDataUrl, cleanNarrationForDisplay } from '../utils/audio';

interface VoiceLabViewProps {
  speakers: VoiceProfile[];
  language: VideoLanguage;
  speakerMode: 'single' | 'multi';
  onChangeSpeakers: (next: VoiceProfile[]) => void;
  onChangeLanguage: (lang: VideoLanguage) => void;
  onChangeSpeakerMode: (mode: 'single' | 'multi') => void;
}

const SAMPLE_SCRIPTS: Record<'single' | 'multi', string> = {
  single:
    'Socho ek aisa studio jahan aap sirf ek topic likhte ho, <breath> aur kuch hi minutes mein aapko natural human voiceover aur cinema-ready storyboard mil jata hai.',
  multi: '',
};

const DEFAULT_MULTI_LINES = [
  {
    speakerIdx: 0,
    text: 'Welcome back! <breath> Aaj hum test kar rahe hain ki AI voices real podcast jaise kitne natural sound kar sakti hain.',
  },
  {
    speakerIdx: 1,
    text: 'Exactly |yeah| aur sabse impressive cheez hai Hinglish rhythm — jahan pause aur emotion bilkul human feel hote hain.',
  },
];

export function VoiceLabView({
  speakers,
  language,
  speakerMode,
  onChangeSpeakers,
  onChangeLanguage,
  onChangeSpeakerMode,
}: VoiceLabViewProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [previewText, setPreviewText] = useState(SAMPLE_SCRIPTS.single);
  const [multiLines, setMultiLines] = useState(DEFAULT_MULTI_LINES);
  const [expressiveMode, setExpressiveMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [styleApplied, setStyleApplied] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [consentChecked, setConsentChecked] = useState(false);
  const [cloneName, setCloneName] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speaker = speakers[selectedIdx] || speakers[0];

  const displayText =
    speakerMode === 'multi'
      ? multiLines.map((l) => `${speakers[l.speakerIdx]?.speakerName || 'Host'}: ${cleanNarrationForDisplay(l.text)}`).join(' ')
      : cleanNarrationForDisplay(previewText);
  const words = displayText.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onTime = () => {
      if (!el.duration || !Number.isFinite(el.duration)) return;
      const pct = el.currentTime / el.duration;
      setActiveWordIdx(Math.min(words.length - 1, Math.floor(pct * words.length)));
    };
    const onEnd = () => {
      setIsPlaying(false);
      setActiveWordIdx(-1);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', onEnd);
    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', onEnd);
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
    };
  }, [words.length, audioUrl]);

  const updateSpeaker = <K extends keyof VoiceProfile>(key: K, value: VoiceProfile[K]) => {
    const next = speakers.map((s, idx) => (idx === selectedIdx ? { ...s, [key]: value } : s));
    onChangeSpeakers(next);
  };

  const insertCue = (cue: string) => {
    setPreviewText((prev) => `${prev.trim()} ${cue} `);
  };

  const handleSynthesizePreview = async () => {
    setIsLoading(true);
    setError(null);
    setActiveWordIdx(-1);

    try {
      const payload =
        speakerMode === 'multi'
          ? {
              mode: 'multi',
              language,
              lines: multiLines.map((line) => {
                const sp = speakers[line.speakerIdx] || speakers[0];
                return {
                  speaker: sp.speakerName,
                  voice: sp.geminiVoice,
                  emotion: sp.emotion,
                  text: line.text,
                };
              }),
            }
          : {
              mode: 'single',
              text: previewText,
              language,
              voice: speaker.geminiVoice,
              gender: speaker.gender,
              ageRange: speaker.ageRange,
              accent: speaker.accent,
              speakingStyle: speaker.speakingStyle,
              emotion: speaker.emotion,
              speed: speaker.speed,
              pitch: speaker.pitch,
              customPersona: speaker.customPersona,
              expressive: expressiveMode,
            };

      const res = await fetch('/api/voice-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Voice synthesis failed.');
      }

      const url = base64ToDataUrl(data.audioBase64, data.mimeType || 'audio/wav');
      setAudioUrl(url);
      setModelUsed(data.modelUsed || 'gemini-3.8-flash-lite-tts');
      setStyleApplied(data.styleApplied || null);

      setTimeout(() => {
        audioRef.current?.play().catch(() => {
          // Browser may require direct click on audio element
        });
      }, 60);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate voice sample.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloneUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!consentChecked) {
      setError('Please confirm voice ownership consent before attaching a clone sample.');
      return;
    }
    setError(null);
    updateSpeaker('isCloned', true);
    updateSpeaker('clonedFileName', file.name);
    if (cloneName.trim()) {
      updateSpeaker('speakerName', cloneName.trim());
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#232C3D] pb-6">
        <div>
          <div className="text-xs text-[#8F9BB0]">Voice System Workbench</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#EDF1F7]">
            Voice Lab & Live Audition
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#8F9BB0]">
            Fine-tune gender, age, Indian/global accent, speaking style, emotion, speed, and pitch. Audition single-speaker narration or multi-speaker podcast dialogue live with real speech synthesis.
          </p>
        </div>

        <div className="inline-flex items-center rounded-md bg-[#121722] p-1">
          <button
            type="button"
            onClick={() => onChangeSpeakerMode('single')}
            className={`cursor-pointer whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
              speakerMode === 'single' ? 'bg-[#232C3D] text-[#EDF1F7]' : 'text-[#8F9BB0] hover:text-[#EDF1F7]'
            }`}
          >
            Single Narrator
          </button>
          <button
            type="button"
            onClick={() => onChangeSpeakerMode('multi')}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
              speakerMode === 'multi' ? 'bg-[#232C3D] text-[#EDF1F7]' : 'text-[#8F9BB0] hover:text-[#EDF1F7]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Multi-Speaker (Host + Guest)
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Speaker Cast + Fine Voice Controls */}
        <section className="space-y-7 lg:col-span-7">
          {/* Speaker Tabs */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#EDF1F7]">01. Cast Slots</h2>
              <span className="text-xs text-[#8F9BB0]">Up to 3 consistent voices per video</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {speakers.map((sp, idx) => {
                const active = idx === selectedIdx;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`cursor-pointer rounded-lg border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-[#E05A2B] bg-[#171E2B]'
                        : 'border-[#232C3D] bg-[#121722] hover:border-[#3B4860]'
                    }`}
                  >
                    <div className="text-xs text-[#8F9BB0]">{sp.label}</div>
                    <div className="mt-1 text-sm font-semibold text-[#EDF1F7]">{sp.speakerName}</div>
                    <div className="mt-1 text-xs text-[#8F9BB0]">
                      {sp.geminiVoice} · {sp.accent}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Voice Profile Fields */}
          <div className="space-y-5 border-t border-[#232C3D] pt-6">
            <h2 className="text-sm font-semibold text-[#EDF1F7]">
              02. Voice Profile — {speaker.speakerName}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="spk-name" className="block text-xs font-medium text-[#8F9BB0]">
                  Character / Host Name
                </label>
                <input
                  id="spk-name"
                  type="text"
                  value={speaker.speakerName}
                  onChange={(e) => updateSpeaker('speakerName', e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                />
              </div>

              <div>
                <label htmlFor="spk-lang" className="block text-xs font-medium text-[#8F9BB0]">
                  Language
                </label>
                <select
                  id="spk-lang"
                  value={language}
                  onChange={(e) => onChangeLanguage(e.target.value as VideoLanguage)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="spk-voice" className="block text-xs font-medium text-[#8F9BB0]">
                  Live Base Voice Timbre
                </label>
                <select
                  id="spk-voice"
                  value={speaker.geminiVoice}
                  onChange={(e) => updateSpeaker('geminiVoice', e.target.value as GeminiVoiceName)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                >
                  {GEMINI_VOICE_CATALOG.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.gender})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="spk-gender" className="block text-xs font-medium text-[#8F9BB0]">
                  Gender
                </label>
                <select
                  id="spk-gender"
                  value={speaker.gender}
                  onChange={(e) => updateSpeaker('gender', e.target.value as VoiceGender)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="spk-age" className="block text-xs font-medium text-[#8F9BB0]">
                  Age Range
                </label>
                <select
                  id="spk-age"
                  value={speaker.ageRange}
                  onChange={(e) => updateSpeaker('ageRange', e.target.value as VoiceAgeRange)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                >
                  {AGE_RANGES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="spk-accent" className="block text-xs font-medium text-[#8F9BB0]">
                  Accent
                </label>
                <select
                  id="spk-accent"
                  value={speaker.accent}
                  onChange={(e) => updateSpeaker('accent', e.target.value as VoiceAccent)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                >
                  {ACCENTS.map((ac) => (
                    <option key={ac} value={ac}>
                      {ac}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="spk-style" className="block text-xs font-medium text-[#8F9BB0]">
                  Speaking Style
                </label>
                <select
                  id="spk-style"
                  value={speaker.speakingStyle}
                  onChange={(e) => updateSpeaker('speakingStyle', e.target.value as SpeakingStyle)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                >
                  {SPEAKING_STYLES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="spk-emotion" className="block text-xs font-medium text-[#8F9BB0]">
                  Emotion Control
                </label>
                <select
                  id="spk-emotion"
                  value={speaker.emotion}
                  onChange={(e) => updateSpeaker('emotion', e.target.value as EmotionTone)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                >
                  {EMOTION_TONES.map((em) => (
                    <option key={em} value={em}>
                      {em}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Fine Speed & Pitch Sliders */}
            <div className="grid grid-cols-1 gap-6 pt-1 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="speed-slider" className="font-medium text-[#8F9BB0]">
                    Speed Control
                  </label>
                  <span className="font-mono tabular-nums text-[#EDF1F7]">{speaker.speed.toFixed(2)}×</span>
                </div>
                <input
                  id="speed-slider"
                  type="range"
                  min={0.75}
                  max={1.4}
                  step={0.05}
                  value={speaker.speed}
                  onChange={(e) => updateSpeaker('speed', Number(e.target.value))}
                  className="studio-slider mt-3 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#5D697E]">
                  <span>Slow (0.75×)</span>
                  <span>Normal</span>
                  <span>Fast (1.40×)</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pitch-slider" className="font-medium text-[#8F9BB0]">
                    Pitch Control
                  </label>
                  <span className="font-mono tabular-nums text-[#EDF1F7]">
                    {speaker.pitch > 0 ? `+${speaker.pitch}` : speaker.pitch} st
                  </span>
                </div>
                <input
                  id="pitch-slider"
                  type="range"
                  min={-4}
                  max={4}
                  step={1}
                  value={speaker.pitch}
                  onChange={(e) => updateSpeaker('pitch', Number(e.target.value))}
                  className="studio-slider mt-3 w-full"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#5D697E]">
                  <span>Deeper (-4)</span>
                  <span>Neutral</span>
                  <span>Brighter (+4)</span>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="custom-persona" className="block text-xs font-medium text-[#8F9BB0]">
                Persona & Delivery Direction
              </label>
              <input
                id="custom-persona"
                type="text"
                value={speaker.customPersona}
                onChange={(e) => updateSpeaker('customPersona', e.target.value)}
                placeholder="e.g., Warm late-night radio storyteller, calm authority, natural pauses..."
                className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
              />
            </div>
          </div>

          {/* Voice Cloning Consent Flow */}
          <div className="border-t border-[#232C3D] pt-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#EDF1F7]">03. Instant Voice Cloning (Consent-Gated)</h2>
              <span className="text-xs text-[#8F9BB0]">Phase 3 paid add-on spec</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#8F9BB0]">
              Attach a clean 30–60 second WAV/MP3 sample to reserve a custom voice profile slot. In production, biometric liveness passphrase verification and C2PA audio watermarking run before activation.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={cloneName}
                onChange={(e) => setCloneName(e.target.value)}
                placeholder="Custom voice name (e.g., My Studio Voice)"
                className="rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
              />
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B]">
                <Upload className="h-3.5 w-3.5" />
                <span>{speaker.clonedFileName ? `Attached: ${speaker.clonedFileName}` : 'Upload 30s Audio Sample'}</span>
                <input type="file" accept="audio/*" onChange={handleCloneUpload} className="hidden" />
              </label>
            </div>
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#8F9BB0]">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#E05A2B]"
              />
              <span>I confirm I own this voice or have recorded explicit consent from the speaker.</span>
            </label>
            {speaker.isCloned && speaker.clonedFileName && (
              <div className="mt-3 inline-flex items-center gap-2 text-xs text-[#F59E0B]">
                <Check className="h-3.5 w-3.5" />
                <span>Local sample saved for {speaker.speakerName} ({speaker.clonedFileName})</span>
              </div>
            )}
          </div>
        </section>

        {/* Right: Live Audition Console + Word Timing Preview */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#232C3D] bg-[#121722] p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-[#E05A2B]" />
                <h2 className="text-base font-semibold text-[#EDF1F7]">Live Sample Audition</h2>
              </div>
              <span className="font-mono text-xs text-[#8F9BB0]">
                {speakerMode === 'multi' ? 'gemini-3.8-flash-tts' : expressiveMode ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts'}
              </span>
            </div>

            {speakerMode === 'single' ? (
              <div className="mt-4">
                <label htmlFor="preview-script" className="block text-xs font-medium text-[#8F9BB0]">
                  First Paragraph / Sample Script
                </label>
                <textarea
                  id="preview-script"
                  rows={4}
                  value={previewText}
                  onChange={(e) => setPreviewText(e.target.value)}
                  className="mt-2 w-full rounded-md border border-[#232C3D] bg-[#0B0E14] px-3.5 py-2.5 text-sm leading-relaxed text-[#EDF1F7]"
                />
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#8F9BB0]">Insert cue:</span>
                  {['<breath>', '<laugh>', '<gasp>', '|mhm|', '|yeah|'].map((cue) => (
                    <button
                      key={cue}
                      type="button"
                      onClick={() => insertCue(cue)}
                      className="cursor-pointer rounded border border-[#232C3D] bg-[#0B0E14] px-2 py-1 font-mono text-[11px] text-[#8F9BB0] transition-colors hover:border-[#E05A2B] hover:text-[#EDF1F7]"
                    >
                      {cue}
                    </button>
                  ))}
                </div>
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#8F9BB0]">
                  <input
                    type="checkbox"
                    checked={expressiveMode}
                    onChange={(e) => setExpressiveMode(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#E05A2B]"
                  />
                  <span>Use expressive Voice Design engine (natural breaths & micro-pauses)</span>
                </label>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="text-xs text-[#8F9BB0]">Dual-Speaker Dialogue Lines</div>
                {multiLines.map((line, i) => (
                  <div key={i} className="space-y-1.5">
                    <select
                      value={line.speakerIdx}
                      onChange={(e) => {
                        const next = multiLines.map((l, idx) =>
                          idx === i ? { ...l, speakerIdx: Number(e.target.value) } : l
                        );
                        setMultiLines(next);
                      }}
                      className="rounded border border-[#232C3D] bg-[#0B0E14] px-2 py-1 text-xs text-[#EDF1F7]"
                    >
                      {speakers.map((s, sIdx) => (
                        <option key={s.id} value={sIdx}>
                          {s.speakerName} ({s.geminiVoice})
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={2}
                      value={line.text}
                      onChange={(e) => {
                        const next = multiLines.map((l, idx) =>
                          idx === i ? { ...l, text: e.target.value } : l
                        );
                        setMultiLines(next);
                      }}
                      className="w-full rounded-md border border-[#232C3D] bg-[#0B0E14] px-3 py-2 text-sm text-[#EDF1F7]"
                    />
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleSynthesizePreview}
              disabled={isLoading}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#E05A2B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#EB6A3D] disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Synthesizing Audio…
                </>
              ) : isPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Regenerate Sample
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {speakerMode === 'multi' ? 'Generate Multi-Speaker Sample' : 'Audition Voice Sample'}
                </>
              )}
            </button>

            {error && (
              <p role="alert" className="mt-3 rounded-md border border-[#DC2626]/40 bg-[#DC2626]/10 px-3 py-2 text-xs text-[#FCA5A5]">
                {error}
              </p>
            )}

            {audioUrl && (
              <div className="mt-5 space-y-4 border-t border-[#232C3D] pt-4">
                <div className="flex items-center justify-between text-xs text-[#8F9BB0]">
                  <span className="inline-flex items-center gap-1.5 text-[#EDF1F7]">
                    <Volume2 className="h-3.5 w-3.5 text-[#E05A2B]" />
                    24 kHz WAV Studio Master
                  </span>
                  <span className="font-mono">{modelUsed}</span>
                </div>
                <audio ref={audioRef} src={audioUrl} controls className="h-9 w-full" />

                {/* Word-Level Highlighting Preview */}
                <div>
                  <div className="mb-2 text-[11px] font-medium text-[#8F9BB0]">
                    Dynamic Caption Word-Highlight Preview
                  </div>
                  <div className="rounded-md bg-[#0B0E14] p-3 text-sm leading-relaxed text-[#8F9BB0]">
                    {words.map((word, idx) => (
                      <span
                        key={`${word}-${idx}`}
                        className={`mr-1 inline-block transition-colors duration-100 ${
                          idx === activeWordIdx
                            ? 'text-[#F59E0B] font-semibold'
                            : idx < activeWordIdx
                              ? 'text-[#EDF1F7]'
                              : 'text-[#8F9BB0]'
                        }`}
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>

                {styleApplied && (
                  <p className="text-[11px] leading-relaxed text-[#5D697E]">
                    Direction applied: {styleApplied}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Multi-Provider Architecture Matrix */}
          <div className="rounded-xl border border-[#232C3D] bg-[#121722] p-6">
            <h3 className="text-sm font-semibold text-[#EDF1F7]">TTS Provider Routing Matrix</h3>
            <p className="mt-1 text-xs text-[#8F9BB0]">
              Click a provider to set your project export routing target. Live audition runs via Gemini 3.8 TTS.
            </p>
            <div className="mt-4 divide-y divide-[#232C3D]">
              {TTS_PROVIDERS.map((prov) => {
                const selected = speaker.provider === prov.name;
                return (
                  <button
                    key={prov.name}
                    type="button"
                    onClick={() => updateSpeaker('provider', prov.name as TTSProvider)}
                    className={`flex w-full cursor-pointer items-start justify-between gap-3 py-3 text-left transition-colors ${
                      selected ? 'text-[#EDF1F7]' : 'text-[#8F9BB0] hover:text-[#EDF1F7]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <span className={selected ? 'text-[#E05A2B]' : 'text-[#EDF1F7]'}>
                          {prov.name}
                        </span>
                        <span className="text-[11px] text-[#5D697E]">
                          {prov.liveHere ? 'Live' : prov.role}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#8F9BB0]">{prov.strength}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#5D697E]">
                      {prov.latency}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
