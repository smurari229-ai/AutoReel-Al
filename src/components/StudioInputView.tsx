import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Loader2,
  Mic2,
  Play,
  SlidersHorizontal,
  Square,
  Upload,
} from 'lucide-react';
import {
  LANGUAGES,
  QUICK_TOPIC_PRESETS,
  STYLE_ASSETS,
  estimateCredits,
} from '../data/presets';
import {
  AspectRatio,
  VideoInputConfig,
  VideoLanguage,
  VisualStyle,
  VoiceProfile,
} from '../types';

interface StudioInputViewProps {
  input: VideoInputConfig;
  speakers: VoiceProfile[];
  credits: number;
  isGenerating: boolean;
  error: string | null;
  onChangeInput: (next: VideoInputConfig) => void;
  onGenerate: () => void;
  onOpenVoiceLab: () => void;
  onOpenBlueprint: () => void;
  onAuditionHook: (text: string) => Promise<string | null>;
}

const STYLES: VisualStyle[] = [
  'Cinematic',
  '3D Render',
  'Documentary',
  'Motion Graphics',
  '2D Illustration',
  'Realistic',
];

const LENGTH_OPTIONS = [
  { label: '30 sec', value: 30, note: 'Reels / Shorts' },
  { label: '60 sec', value: 60, note: 'Balanced' },
  { label: '90 sec', value: 90, note: 'Deep explainer' },
  { label: '180 sec', value: 180, note: 'Long essay' },
];

const RATIOS: AspectRatio[] = ['16:9', '9:16', '1:1'];

export function StudioInputView({
  input,
  speakers,
  credits,
  isGenerating,
  error,
  onChangeInput,
  onGenerate,
  onOpenVoiceLab,
  onOpenBlueprint,
  onAuditionHook,
}: StudioInputViewProps) {
  const [auditioning, setAuditioning] = useState(false);
  const [auditionUrl, setAuditionUrl] = useState<string | null>(null);
  const [auditionError, setAuditionError] = useState<string | null>(null);

  const cost = estimateCredits(input);
  const primarySpeaker = speakers[0];
  const activeStyle = STYLE_ASSETS[input.style];
  const canAfford = credits >= cost.total;

  const update = <K extends keyof VideoInputConfig>(key: K, value: VideoInputConfig[K]) => {
    onChangeInput({ ...input, [key]: value });
  };

  const handleAudition = async () => {
    if (!input.topic.trim()) return;
    setAuditioning(true);
    setAuditionError(null);
    const sample =
      input.language === 'Hindi'
        ? `${input.topic.slice(0, 140)}। आइए जानते हैं इसके पीछे की पूरी कहानी।`
        : input.language === 'Hinglish'
          ? `Socho agar yeh real ho jaye — ${input.topic.slice(0, 140)}. Chaliye step by step decode karte hain.`
          : `Imagine this for a second — ${input.topic.slice(0, 140)}. Let's break down what actually happens next.`;
    try {
      const url = await onAuditionHook(sample);
      if (url) setAuditionUrl(url);
    } catch (e) {
      setAuditionError(e instanceof Error ? e.message : 'Voice preview failed.');
    } finally {
      setAuditioning(false);
    }
  };

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        update('brandLogoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Studio Hero Split */}
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left: Input Composer */}
        <section className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs text-[#8F9BB0]">
              <span>Topic2Video Production Studio</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{credits} demo credits</span>
            </div>

            <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-[#EDF1F7] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Build a structured script, scene-by-scene storyboard and production assets
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#8F9BB0]">
              Generate structured scripts, audition natural Hindi, Hinglish, or English voiceovers with emotion tags, edit scene by scene, and inspect the complete AutoReel engineering blueprint.
            </p>

            {/* Simple / Advanced Segmented Toggle */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#232C3D] pb-4">
              <div className="inline-flex items-center rounded-md bg-[#121722] p-1">
                <button
                  type="button"
                  onClick={() => update('mode', 'simple')}
                  className={`cursor-pointer whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    input.mode === 'simple'
                      ? 'bg-[#232C3D] text-[#EDF1F7]'
                      : 'text-[#8F9BB0] hover:text-[#EDF1F7]'
                  }`}
                >
                  Simple Prompt
                </button>
                <button
                  type="button"
                  onClick={() => update('mode', 'advanced')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    input.mode === 'advanced'
                      ? 'bg-[#232C3D] text-[#EDF1F7]'
                      : 'text-[#8F9BB0] hover:text-[#EDF1F7]'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Advanced Brief
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#8F9BB0]">
                <span className="font-mono tabular-nums">
                  {input.videoLengthSeconds}s · {input.aspectRatio} · {input.language}
                </span>
                <button
                  type="button"
                  onClick={onOpenBlueprint}
                  className="cursor-pointer whitespace-nowrap font-medium text-[#EDF1F7] underline decoration-[#232C3D] underline-offset-4 transition-colors hover:decoration-[#E05A2B]"
                >
                  View PRD & Blueprint
                </button>
              </div>
            </div>

            {/* Primary Topic Box */}
            <div className="mt-5">
              <label htmlFor="video-topic" className="block text-sm font-medium text-[#EDF1F7]">
                Topic or Detailed Prompt
              </label>
              <textarea
                id="video-topic"
                rows={4}
                value={input.topic}
                onChange={(e) => update('topic', e.target.value)}
                placeholder="Describe the story, hook, key points, or style you want AutoReel to produce..."
                className="mt-2 w-full resize-y rounded-lg border border-[#232C3D] bg-[#121722] px-4 py-3 text-[15px] leading-relaxed text-[#EDF1F7] placeholder:text-[#5D697E] transition-colors focus:border-[#E05A2B] focus:outline-none"
              />

              {/* Quick Topic Presets */}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#8F9BB0]">
                <span>Try:</span>
                {QUICK_TOPIC_PRESETS.slice(0, 3).map((preset, i) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => update('topic', preset)}
                    className="cursor-pointer text-left text-[#8F9BB0] underline decoration-[#232C3D] underline-offset-4 transition-colors hover:text-[#EDF1F7] hover:decoration-[#E05A2B]"
                  >
                    Preset {i + 1}: {preset.slice(0, 32)}…
                  </button>
                ))}
              </div>
            </div>

            {/* Core Controls Row (always visible) */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="lang-select" className="block text-xs font-medium text-[#8F9BB0]">
                  Language
                </label>
                <select
                  id="lang-select"
                  value={input.language}
                  onChange={(e) => update('language', e.target.value as VideoLanguage)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2.5 text-sm text-[#EDF1F7]"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="length-select" className="block text-xs font-medium text-[#8F9BB0]">
                  Video Length
                </label>
                <select
                  id="length-select"
                  value={input.videoLengthSeconds}
                  onChange={(e) => update('videoLengthSeconds', Number(e.target.value))}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2.5 text-sm tabular-nums text-[#EDF1F7]"
                >
                  {LENGTH_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.note}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ratio-select" className="block text-xs font-medium text-[#8F9BB0]">
                  Aspect Ratio
                </label>
                <select
                  id="ratio-select"
                  value={input.aspectRatio}
                  onChange={(e) => update('aspectRatio', e.target.value as AspectRatio)}
                  className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2.5 text-sm font-mono tabular-nums text-[#EDF1F7]"
                >
                  {RATIOS.map((ratio) => (
                    <option key={ratio} value={ratio}>
                      {ratio === '16:9' ? '16:9 Landscape' : ratio === '9:16' ? '9:16 Vertical Reel' : '1:1 Square'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Expandable Advanced Brief */}
            {input.mode === 'advanced' && (
              <div className="mt-6 space-y-5 border-t border-[#232C3D] pt-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="audience" className="block text-xs font-medium text-[#8F9BB0]">
                      Target Audience
                    </label>
                    <input
                      id="audience"
                      type="text"
                      value={input.targetAudience}
                      onChange={(e) => update('targetAudience', e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                    />
                  </div>
                  <div>
                    <label htmlFor="tone" className="block text-xs font-medium text-[#8F9BB0]">
                      Narrative Tone
                    </label>
                    <input
                      id="tone"
                      type="text"
                      value={input.tone}
                      onChange={(e) => update('tone', e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="music-pref" className="block text-xs font-medium text-[#8F9BB0]">
                      Background Music
                    </label>
                    <input
                      id="music-pref"
                      type="text"
                      value={input.musicPreference}
                      onChange={(e) => update('musicPreference', e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                    />
                  </div>
                  <div>
                    <label htmlFor="speaker-mode" className="block text-xs font-medium text-[#8F9BB0]">
                      Speaker Format
                    </label>
                    <select
                      id="speaker-mode"
                      value={input.speakerMode}
                      onChange={(e) => update('speakerMode', e.target.value as 'single' | 'multi')}
                      className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                    >
                      <option value="single">Single Narrator</option>
                      <option value="multi">Multi-Speaker (Host + Guest)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="res-select" className="block text-xs font-medium text-[#8F9BB0]">
                      Target Export
                    </label>
                    <select
                      id="res-select"
                      value={input.resolution}
                      onChange={(e) => update('resolution', e.target.value as '1080p' | '4K')}
                      className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm font-mono tabular-nums text-[#EDF1F7]"
                    >
                      <option value="1080p">1080p MP4</option>
                      <option value="4K">4K UHD MP4</option>
                    </select>
                  </div>
                </div>

                {/* Brand Kit & References */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="brand-name" className="block text-xs font-medium text-[#8F9BB0]">
                      Brand Watermark
                    </label>
                    <input
                      id="brand-name"
                      type="text"
                      value={input.brandName}
                      onChange={(e) => update('brandName', e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                    />
                  </div>
                  <div>
                    <label htmlFor="brand-color" className="block text-xs font-medium text-[#8F9BB0]">
                      Brand Accent Color
                    </label>
                    <div className="mt-1.5 flex items-center gap-2 rounded-md border border-[#232C3D] bg-[#121722] px-3 py-1.5">
                      <input
                        id="brand-color"
                        type="color"
                        value={input.brandColor}
                        onChange={(e) => update('brandColor', e.target.value)}
                        className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                      />
                      <span className="font-mono text-xs tabular-nums text-[#EDF1F7]">{input.brandColor}</span>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-[#8F9BB0]">Logo Upload (Optional)</span>
                    <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-xs text-[#8F9BB0] transition-colors hover:text-[#EDF1F7]">
                      <Upload className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{input.brandLogoUrl ? 'Logo attached' : 'Attach PNG / SVG'}</span>
                      <input type="file" accept="image/*" onChange={handleLogoFile} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label htmlFor="ref-notes" className="block text-xs font-medium text-[#8F9BB0]">
                    Character & Reference Image Notes
                  </label>
                  <input
                    id="ref-notes"
                    type="text"
                    value={input.referenceNotes}
                    onChange={(e) => update('referenceNotes', e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
                  />
                </div>

                {/* Audio/Caption toggles */}
                <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-[#EDF1F7]">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={input.autoDucking}
                      onChange={(e) => update('autoDucking', e.target.checked)}
                      className="h-4 w-4 accent-[#E05A2B]"
                    />
                    <span>Auto music volume ducking</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={input.dynamicCaptions}
                      onChange={(e) => update('dynamicCaptions', e.target.checked)}
                      className="h-4 w-4 accent-[#E05A2B]"
                    />
                    <span>Word-highlighted captions</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Primary Action Bar */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#232C3D] pt-5">
            <div className="text-xs text-[#8F9BB0]">
              <span>Demo credit estimate: </span>
              <span className="font-mono font-semibold tabular-nums text-[#EDF1F7]">{cost.total} credits</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="tabular-nums">
                Script {cost.script} / Voice {cost.voice} / Visuals {cost.visuals} / Mux {cost.render}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAudition}
                disabled={auditioning || !input.topic.trim()}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-[#232C3D] bg-[#121722] px-4 py-2.5 text-sm font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {auditioning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : auditionUrl ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                Preview Voice
              </button>

              <button
                type="button"
                onClick={onGenerate}
                disabled={isGenerating || !input.topic.trim() || !canAfford}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#E05A2B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#EB6A3D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Directing Scenes…
                  </>
                ) : (
                  <>
                    <Clapperboard className="h-4 w-4" />
                    Generate Script & Storyboard
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-md border border-[#DC2626]/40 bg-[#DC2626]/10 px-4 py-3 text-sm text-[#FCA5A5]">
              {error}
            </p>
          )}

          {auditionError && (
            <p role="alert" className="mt-4 rounded-md border border-[#DC2626]/40 bg-[#DC2626]/10 px-4 py-3 text-sm text-[#FCA5A5]">
              {auditionError}
            </p>
          )}

          {auditionUrl && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#232C3D] bg-[#121722] px-4 py-3">
              <div className="text-xs text-[#8F9BB0]">
                <span className="font-medium text-[#EDF1F7]">Hook audition ready</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>{primarySpeaker.speakerName} ({primarySpeaker.geminiVoice}, {primarySpeaker.accent})</span>
              </div>
              <audio src={auditionUrl} controls autoPlay className="h-8 w-full max-w-xs" />
            </div>
          )}
        </section>

        {/* Right: Active Style & Voice Casting Preview */}
        <aside className="flex flex-col overflow-hidden rounded-xl border border-[#232C3D] bg-[#121722] lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B0E14] lg:flex-1 lg:aspect-auto">
            <img
              src={activeStyle.url}
              alt={`${activeStyle.label} visual frame preview`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <div className="flex items-center gap-2 text-xs text-[#EDF1F7]/80">
                <span>{activeStyle.label}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{input.aspectRatio}</span>
                <span aria-hidden="true">·</span>
                <span>{input.resolution}</span>
              </div>
              <p className="mt-1 text-base font-semibold text-white">{activeStyle.description}</p>
            </div>
          </div>

          <div className="border-t border-[#232C3D] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[#8F9BB0]">Active Voice Cast</div>
                <div className="mt-1 text-sm font-semibold text-[#EDF1F7]">
                  {input.speakerMode === 'multi'
                    ? `${speakers[0].speakerName} + ${speakers[1].speakerName}`
                    : primarySpeaker.speakerName}
                </div>
                <div className="mt-1 text-xs text-[#8F9BB0]">
                  {primarySpeaker.gender} · {primarySpeaker.ageRange} · {primarySpeaker.accent} · {primarySpeaker.emotion}
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenVoiceLab}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#232C3D] px-3 py-1.5 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B]"
              >
                <Mic2 className="h-3.5 w-3.5" />
                Tune Voice
              </button>
            </div>

            <button
              type="button"
              onClick={() => update('mode', input.mode === 'simple' ? 'advanced' : 'simple')}
              className="mt-4 flex w-full cursor-pointer items-center justify-between border-t border-[#232C3D] pt-3 text-xs font-medium text-[#8F9BB0] transition-colors hover:text-[#EDF1F7]"
            >
              <span>
                {input.mode === 'simple'
                  ? 'Show advanced brief (brand kit, music, resolution)'
                  : 'Collapse advanced brief'}
              </span>
              {input.mode === 'simple' ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* Visual Style Selector Strip */}
      <section className="mt-10 border-t border-[#232C3D] pt-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#EDF1F7]">01. Visual Direction</h2>
          <p className="text-xs text-[#8F9BB0]">Select one look to lock across generated scene prompts and thumbnail art</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {STYLES.map((styleName) => {
            const meta = STYLE_ASSETS[styleName];
            const selected = input.style === styleName;
            return (
              <button
                key={styleName}
                type="button"
                onClick={() => update('style', styleName)}
                className={`group cursor-pointer overflow-hidden rounded-lg border text-left transition-colors ${
                  selected
                    ? 'border-[#E05A2B] bg-[#171E2B]'
                    : 'border-[#232C3D] bg-[#121722] hover:border-[#3B4860]'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#0B0E14]">
                  <img
                    src={meta.url}
                    alt={`${meta.label} style`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <div className="text-sm font-medium text-[#EDF1F7]">{meta.label}</div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-[#8F9BB0]">
                    {selected ? 'Selected' : meta.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
