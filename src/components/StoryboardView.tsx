import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  ImagePlus,
  Loader2,
  Mic2,
  Music2,
  Pause,
  Play,
  RefreshCw,
  SkipBack,
  SkipForward,
  Subtitles,
} from 'lucide-react';
import { EMOTION_TONES } from '../data/presets';
import { readApiJson } from '../utils/api';
import { CameraMotion, SceneItem, VideoProject } from '../types';
import {
  ambientBed,
  base64ToDataUrl,
  buildSrtContent,
  cleanNarrationForDisplay,
  downloadTextFile,
  exportProjectBundle,
  exportThumbnailPng,
  formatTimecode,
} from '../utils/audio';

interface StoryboardViewProps {
  project: VideoProject;
  onUpdateProject: (next: VideoProject) => void;
  onBackToStudio: () => void;
}

export function StoryboardView({ project, onUpdateProject, onBackToStudio }: StoryboardViewProps) {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [voiceActive, setVoiceActive] = useState(false);
  const [wordCursor, setWordCursor] = useState(-1);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [generatingSceneId, setGeneratingSceneId] = useState<string | null>(null);
  const [polishingSceneId, setPolishingSceneId] = useState<string | null>(null);
  const [polishInstruction, setPolishInstruction] = useState('Make this line punchier and more conversational');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [copiedSeo, setCopiedSeo] = useState(false);
  const [thumbHeadline, setThumbHeadline] = useState(project.seo.thumbnailHeadline);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const scene = project.scenes[activeSceneIdx] || project.scenes[0];
  const totalDuration = project.scenes.reduce((sum, s) => sum + (s.audioDurationSec || s.durationSec), 0);
  const priorDuration = project.scenes
    .slice(0, activeSceneIdx)
    .reduce((sum, s) => sum + (s.audioDurationSec || s.durationSec), 0);

  const cleanText = scene ? cleanNarrationForDisplay(scene.narration) : '';
  const words = cleanText.split(/\s+/).filter(Boolean);

  useEffect(() => {
    setThumbHeadline(project.seo.thumbnailHeadline);
  }, [project.id, project.seo.thumbnailHeadline]);

  // Keep ambient ducking bed synchronized with playback & speech activity
  useEffect(() => {
    if (isPlaying && musicEnabled) {
      const shouldDuck = project.input.autoDucking && voiceActive;
      ambientBed.start(shouldDuck);
    } else {
      ambientBed.stop();
    }
    return () => {
      ambientBed.stop();
    };
  }, [isPlaying, musicEnabled, voiceActive, project.input.autoDucking]);

  // Drive playback timer when scene has no generated audio, or sync with real HTMLAudioElement
  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (!isPlaying || !scene) {
      setVoiceActive(false);
      return;
    }

    const audioEl = audioRef.current;
    if (scene.audioDataUrl && audioEl) {
      audioEl.currentTime = 0;
      setVoiceActive(true);
      audioEl.play().catch(() => {
        setVoiceActive(false);
      });
      return;
    }

    // Visual storyboard simulation timer (no real audio synthesized yet for this scene)
    const durationMs = Math.max(3000, (scene.durationSec || 8) * 1000);
    const start = performance.now();
    setVoiceActive(true);

    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(1, elapsed / durationMs);
      setSceneProgress(pct);
      setWordCursor(Math.min(words.length - 1, Math.floor(pct * words.length)));
      if (pct >= 1) {
        if (activeSceneIdx < project.scenes.length - 1) {
          setActiveSceneIdx((prev) => prev + 1);
          setSceneProgress(0);
          setWordCursor(-1);
        } else {
          setIsPlaying(false);
          setVoiceActive(false);
          setWordCursor(-1);
        }
      }
    }, 100);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, activeSceneIdx, scene?.id, scene?.audioDataUrl, scene?.durationSec, words.length, project.scenes.length]);

  const updateScene = (sceneId: string, patch: Partial<SceneItem>) => {
    onUpdateProject({
      ...project,
      updatedAt: new Date().toISOString(),
      scenes: project.scenes.map((s) => (s.id === sceneId ? { ...s, ...patch } : s)),
    });
  };

  const handleSynthesizeSceneVoice = async (target: SceneItem) => {
    setGeneratingSceneId(target.id);
    setStatusError(null);
    const matchedSpeaker =
      project.speakers.find((sp) => sp.speakerName.toLowerCase() === target.speaker.toLowerCase()) ||
      project.speakers[0];

    try {
      const res = await fetch('/api/voice-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'single',
          text: target.narration,
          language: project.input.language,
          voice: matchedSpeaker.geminiVoice,
          gender: matchedSpeaker.gender,
          ageRange: matchedSpeaker.ageRange,
          accent: matchedSpeaker.accent,
          speakingStyle: matchedSpeaker.speakingStyle,
          emotion: target.emotion,
          speed: matchedSpeaker.speed,
          pitch: matchedSpeaker.pitch,
          customPersona: matchedSpeaker.customPersona,
          expressive: true,
        }),
      });
      const data = await readApiJson<{ audioBase64: string; mimeType?: string; modelUsed?: string }>(res);
      const dataUrl = base64ToDataUrl(data.audioBase64, data.mimeType || 'audio/wav');
      updateScene(target.id, { audioDataUrl: dataUrl, audioModel: data.modelUsed });
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Unable to generate voiceover.');
    } finally {
      setGeneratingSceneId(null);
    }
  };

  const handlePolishScene = async (target: SceneItem) => {
    if (!polishInstruction.trim()) return;
    setPolishingSceneId(target.id);
    setStatusError(null);
    try {
      const res = await fetch('/api/enhance-scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          narration: target.narration,
          visualPrompt: target.visualPrompt,
          instruction: polishInstruction,
          language: project.input.language,
          emotion: target.emotion,
        }),
      });
      const data = await readApiJson<{ narration: string; emotion: string; pauseCue: string; visualPrompt: string }>(res);
      updateScene(target.id, {
        narration: data.narration,
        emotion: data.emotion,
        pauseCue: data.pauseCue,
        visualPrompt: data.visualPrompt,
        audioDataUrl: undefined,
      });
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Failed to rewrite scene.');
    } finally {
      setPolishingSceneId(null);
    }
  };

  const handleCustomSceneImage = (e: React.ChangeEvent<HTMLInputElement>, target: SceneItem) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateScene(target.id, { visualUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopySeo = async () => {
    const bundle = `${project.seo.title}\n\n${project.seo.description}\n\n${project.seo.hashtags.join(' ')}`;
    try {
      await navigator.clipboard.writeText(bundle);
      setCopiedSeo(true);
      setTimeout(() => setCopiedSeo(false), 1800);
    } catch {
      // Clipboard blocked in some sandboxes
    }
  };

  const motionClass =
    isPlaying && scene
      ? scene.cameraMotion === 'zoom-in'
        ? 'motion-zoom-in'
        : scene.cameraMotion === 'pan-right'
          ? 'motion-pan-right'
          : 'motion-zoom-out'
      : '';

  const stageRatioClass =
    project.input.aspectRatio === '9:16'
      ? 'mx-auto max-w-[360px] aspect-[9/16]'
      : project.input.aspectRatio === '1:1'
        ? 'mx-auto max-w-[520px] aspect-square'
        : 'aspect-[16/9] w-full';

  if (!scene) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 text-center">
        <p className="text-sm text-[#8F9BB0]">No scenes available yet.</p>
        <button
          type="button"
          onClick={onBackToStudio}
          className="mt-4 cursor-pointer rounded-md bg-[#E05A2B] px-4 py-2 text-sm font-semibold text-white"
        >
          Go to Studio
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#232C3D] pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8F9BB0]">
            <span>{project.input.style}</span>
            <span aria-hidden="true">·</span>
            <span>{project.input.language}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatTimecode(totalDuration)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.scenes.length} scenes</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#EDF1F7] sm:text-3xl">
            {project.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => downloadTextFile(`${project.id}.srt`, buildSrtContent(project.scenes))}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B]"
          >
            <Subtitles className="h-3.5 w-3.5" />
            Export SRT
          </button>
          <button
            type="button"
            onClick={() => exportProjectBundle(project)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B]"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            Export JSON
          </button>
        </div>
      </div>

      {statusError && (
        <p role="alert" className="mt-4 rounded-md border border-[#DC2626]/40 bg-[#DC2626]/10 px-4 py-3 text-sm text-[#FCA5A5]">
          {statusError}
        </p>
      )}

      {/* Main Studio Split: Video Monitor + Scene Editor */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Preview Monitor + Transport + Timeline */}
        <section className="space-y-5 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-[#232C3D] bg-[#06080B]">
            <div className={`relative overflow-hidden ${stageRatioClass}`}>
              <img
                key={`${scene.id}-${isPlaying ? 'play' : 'pause'}`}
                src={scene.visualUrl}
                alt={scene.headline}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${motionClass}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />

              {/* Brand Watermark */}
              <div className="absolute left-5 top-4 flex items-center gap-2 text-xs font-medium text-white/85">
                {project.input.brandLogoUrl && (
                  <img
                    src={project.input.brandLogoUrl}
                    alt="Brand logo"
                    className="h-5 w-5 rounded object-contain"
                  />
                )}
                <span>{project.input.brandName || 'AutoReel'}</span>
              </div>

              {/* Dynamic Word-Highlighted Captions */}
              {project.input.dynamicCaptions && (
                <div className="absolute inset-x-0 bottom-6 px-6 text-center">
                  <div className="inline-block max-w-[92%] rounded-md bg-black/65 px-4 py-2.5 backdrop-blur-sm">
                    <p className="text-sm font-semibold leading-snug text-white sm:text-base">
                      {words.slice(0, 26).map((w, idx) => (
                        <span
                          key={`${w}-${idx}`}
                          className={`mr-1.5 inline-block transition-colors duration-100 ${
                            idx === wordCursor
                              ? 'text-[#F59E0B]'
                              : idx < wordCursor
                                ? 'text-white'
                                : 'text-white/75'
                          }`}
                        >
                          {w}
                        </span>
                      ))}
                      {words.length > 26 && <span className="text-white/60">…</span>}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Transport Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#232C3D] bg-[#121722] px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous scene"
                  onClick={() => {
                    setActiveSceneIdx((i) => Math.max(0, i - 1));
                    setSceneProgress(0);
                    setWordCursor(-1);
                  }}
                  className="cursor-pointer rounded p-2 text-[#8F9BB0] transition-colors hover:bg-[#171E2B] hover:text-[#EDF1F7]"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#E05A2B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#EB6A3D]"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  aria-label="Next scene"
                  onClick={() => {
                    setActiveSceneIdx((i) => Math.min(project.scenes.length - 1, i + 1));
                    setSceneProgress(0);
                    setWordCursor(-1);
                  }}
                  className="cursor-pointer rounded p-2 text-[#8F9BB0] transition-colors hover:bg-[#171E2B] hover:text-[#EDF1F7]"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
                <span className="ml-2 font-mono text-xs tabular-nums text-[#8F9BB0]">
                  {formatTimecode(priorDuration + sceneProgress * (scene.audioDurationSec || scene.durationSec))} /{' '}
                  {formatTimecode(totalDuration)}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-[#8F9BB0]">
                <button
                  type="button"
                  onClick={() => setMusicEnabled((m) => !m)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 transition-colors ${
                    musicEnabled ? 'text-[#EDF1F7]' : 'text-[#5D697E]'
                  }`}
                >
                  <Music2 className="h-3.5 w-3.5" />
                  <span>
                    {musicEnabled
                      ? project.input.autoDucking && voiceActive
                        ? 'Music ducked (-12 dB)'
                        : `Music bed (${project.estimatedMusicBpm} BPM)`
                      : 'Music muted'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Hidden real audio element bound to current scene WAV */}
          {scene.audioDataUrl && (
            <audio
              ref={audioRef}
              src={scene.audioDataUrl}
              onTimeUpdate={(e) => {
                const el = e.currentTarget;
                if (!el.duration || !Number.isFinite(el.duration)) return;
                const pct = el.currentTime / el.duration;
                setSceneProgress(pct);
                setWordCursor(Math.min(words.length - 1, Math.floor(pct * words.length)));
              }}
              onLoadedMetadata={(e) => {
                const dur = Math.ceil(e.currentTarget.duration);
                if (dur > 0 && scene.audioDurationSec !== dur) {
                  updateScene(scene.id, { audioDurationSec: dur });
                }
              }}
              onEnded={() => {
                setVoiceActive(false);
                setWordCursor(-1);
                if (activeSceneIdx < project.scenes.length - 1) {
                  setActiveSceneIdx((i) => i + 1);
                  setSceneProgress(0);
                } else {
                  setIsPlaying(false);
                }
              }}
              className="hidden"
            />
          )}

          {/* Scene Filmstrip Timeline */}
          <div>
            <div className="mb-2.5 flex items-center justify-between text-xs text-[#8F9BB0]">
              <span>Scene Timeline</span>
              <span className="font-mono tabular-nums">
                Scene {activeSceneIdx + 1} of {project.scenes.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {project.scenes.map((sc, idx) => {
                const active = idx === activeSceneIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveSceneIdx(idx);
                      setSceneProgress(0);
                      setWordCursor(-1);
                    }}
                    className={`cursor-pointer overflow-hidden rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-[#E05A2B] bg-[#171E2B]'
                        : 'border-[#232C3D] bg-[#121722] hover:border-[#3B4860]'
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B0E14]">
                      <img
                        src={sc.visualUrl}
                        alt={sc.headline}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#8F9BB0]">
                        <span>S{String(sc.index).padStart(2, '0')}</span>
                        <span>{sc.audioDurationSec || sc.durationSec}s</span>
                      </div>
                      <div className="mt-0.5 truncate text-xs font-medium text-[#EDF1F7]">
                        {sc.headline}
                      </div>
                      <div className="mt-1 text-[11px] text-[#5D697E]">
                        {sc.audioDataUrl ? 'Voice ready' : 'Draft timing'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Active Scene Editor */}
        <aside className="rounded-xl border border-[#232C3D] bg-[#121722] p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3 border-b border-[#232C3D] pb-4">
            <div>
              <div className="font-mono text-xs tabular-nums text-[#8F9BB0]">
                Scene {String(scene.index).padStart(2, '0')} · {scene.transition}
              </div>
              <h2 className="mt-1 text-lg font-semibold text-[#EDF1F7]">{scene.headline}</h2>
            </div>

            <button
              type="button"
              onClick={() => handleSynthesizeSceneVoice(scene)}
              disabled={generatingSceneId === scene.id}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-[#E05A2B] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#EB6A3D] disabled:opacity-50"
            >
              {generatingSceneId === scene.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Mic2 className="h-3.5 w-3.5" />
              )}
              {scene.audioDataUrl ? 'Re-voice Scene' : 'Generate Voice'}
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sc-speaker" className="block text-xs text-[#8F9BB0]">
                  Speaker
                </label>
                <select
                  id="sc-speaker"
                  value={scene.speaker}
                  onChange={(e) => updateScene(scene.id, { speaker: e.target.value, audioDataUrl: undefined })}
                  className="mt-1 w-full rounded-md border border-[#232C3D] bg-[#0B0E14] px-2.5 py-2 text-sm text-[#EDF1F7]"
                >
                  {project.speakers.map((sp) => (
                    <option key={sp.id} value={sp.speakerName}>
                      {sp.speakerName} ({sp.geminiVoice})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sc-emotion" className="block text-xs text-[#8F9BB0]">
                  Emotion Tag
                </label>
                <select
                  id="sc-emotion"
                  value={scene.emotion}
                  onChange={(e) => updateScene(scene.id, { emotion: e.target.value, audioDataUrl: undefined })}
                  className="mt-1 w-full rounded-md border border-[#232C3D] bg-[#0B0E14] px-2.5 py-2 text-sm text-[#EDF1F7]"
                >
                  {EMOTION_TONES.map((em) => (
                    <option key={em} value={em}>
                      {em}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="sc-narration" className="block text-xs text-[#8F9BB0]">
                Spoken Script (supports &lt;breath&gt;, |mhm|, &lt;laugh&gt;)
              </label>
              <textarea
                id="sc-narration"
                rows={4}
                value={scene.narration}
                onChange={(e) => updateScene(scene.id, { narration: e.target.value, audioDataUrl: undefined })}
                className="mt-1 w-full rounded-md border border-[#232C3D] bg-[#0B0E14] px-3 py-2.5 text-sm leading-relaxed text-[#EDF1F7]"
              />
              <div className="mt-1 text-[11px] text-[#5D697E]">Pause cue: {scene.pauseCue}</div>
            </div>

            {scene.audioDataUrl && (
              <div>
                <div className="mb-1 text-[11px] text-[#8F9BB0]">
                  Rendered audio ({scene.audioModel || 'gemini-3.8-flash-tts'})
                </div>
                <audio src={scene.audioDataUrl} controls className="h-8 w-full" />
              </div>
            )}

            {/* Quick AI Rewrite */}
            <div className="border-t border-[#232C3D] pt-4">
              <label htmlFor="polish-input" className="block text-xs text-[#8F9BB0]">
                Rewrite Only This Scene
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="polish-input"
                  type="text"
                  value={polishInstruction}
                  onChange={(e) => setPolishInstruction(e.target.value)}
                  className="min-w-0 flex-1 rounded-md border border-[#232C3D] bg-[#0B0E14] px-3 py-1.5 text-xs text-[#EDF1F7]"
                />
                <button
                  type="button"
                  onClick={() => handlePolishScene(scene)}
                  disabled={polishingSceneId === scene.id}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#232C3D] bg-[#171E2B] px-3 py-1.5 text-xs font-medium text-[#EDF1F7] transition-colors hover:border-[#E05A2B] disabled:opacity-50"
                >
                  {polishingSceneId === scene.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  Rewrite
                </button>
              </div>
            </div>

            <div className="border-t border-[#232C3D] pt-4">
              <label htmlFor="sc-visual" className="block text-xs text-[#8F9BB0]">
                Visual Prompt
              </label>
              <textarea
                id="sc-visual"
                rows={2}
                value={scene.visualPrompt}
                onChange={(e) => updateScene(scene.id, { visualPrompt: e.target.value })}
                className="mt-1 w-full rounded-md border border-[#232C3D] bg-[#0B0E14] px-3 py-2 text-xs leading-relaxed text-[#EDF1F7]"
              />

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sc-motion" className="block text-xs text-[#8F9BB0]">
                    Camera Movement
                  </label>
                  <select
                    id="sc-motion"
                    value={scene.cameraMotion}
                    onChange={(e) => updateScene(scene.id, { cameraMotion: e.target.value as CameraMotion })}
                    className="mt-1 w-full rounded-md border border-[#232C3D] bg-[#0B0E14] px-2.5 py-1.5 text-xs text-[#EDF1F7]"
                  >
                    <option value="zoom-in">Slow Push Zoom-In</option>
                    <option value="pan-right">Horizontal Pan Right</option>
                    <option value="zoom-out">Reveal Zoom-Out</option>
                  </select>
                </div>

                <div>
                  <span className="block text-xs text-[#8F9BB0]">Swap Frame Image</span>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#232C3D] bg-[#0B0E14] px-2.5 py-1.5 text-xs text-[#EDF1F7] transition-colors hover:border-[#E05A2B]">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>Upload Plate</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleCustomSceneImage(e, scene)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Production Row: Character Bible + Thumbnail Studio + SEO Package */}
      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#232C3D] pt-8 lg:grid-cols-12">
        {/* Auto Thumbnail Studio */}
        <section className="lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#EDF1F7]">Auto Thumbnail Studio</h2>
            <button
              type="button"
              onClick={() =>
                exportThumbnailPng({
                  imageUrl: project.scenes[0]?.visualUrl || scene.visualUrl,
                  headline: thumbHeadline,
                  subline: project.seo.title,
                  brandColor: project.input.brandColor,
                  brandName: project.input.brandName,
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#232C3D] px-3 py-1.5 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PNG
            </button>
          </div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-[#232C3D] bg-[#0B0E14]">
            <img
              src={project.scenes[0]?.visualUrl || scene.visualUrl}
              alt="Thumbnail preview"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0E14]/90 via-[#0B0E14]/55 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex max-w-[75%] flex-col justify-center p-6">
              <div
                className="mb-2 h-1.5 w-10"
                style={{ backgroundColor: project.input.brandColor || '#E05A2B' }}
              />
              <div className="font-[var(--font-display)] text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                {thumbHeadline}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-white/80">{project.seo.title}</p>
            </div>
          </div>
          <input
            type="text"
            value={thumbHeadline}
            onChange={(e) => setThumbHeadline(e.target.value)}
            aria-label="Thumbnail headline"
            className="mt-3 w-full rounded-md border border-[#232C3D] bg-[#121722] px-3 py-2 text-sm text-[#EDF1F7]"
          />
          <p className="mt-2 text-xs leading-relaxed text-[#8F9BB0]">{project.seo.thumbnailConcept}</p>
        </section>

        {/* Character Bible & SEO Package */}
        <section className="space-y-6 lg:col-span-7">
          <div>
            <h2 className="text-base font-semibold text-[#EDF1F7]">Character & Style Consistency Bible</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#8F9BB0]">{project.characterBible}</p>
          </div>

          <div className="border-t border-[#232C3D] pt-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#EDF1F7]">SEO Publishing Package</h2>
              <button
                type="button"
                onClick={handleCopySeo}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#232C3D] px-3 py-1.5 text-xs font-medium text-[#EDF1F7] transition-colors hover:bg-[#171E2B]"
              >
                {copiedSeo ? <Check className="h-3.5 w-3.5 text-[#F59E0B]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedSeo ? 'Copied' : 'Copy Package'}
              </button>
            </div>

            <div className="mt-3 space-y-3 text-sm">
              <div>
                <div className="text-xs text-[#5D697E]">Recommended Title</div>
                <div className="mt-0.5 font-medium text-[#EDF1F7]">{project.seo.title}</div>
              </div>
              <div>
                <div className="text-xs text-[#5D697E]">Description</div>
                <p className="mt-0.5 leading-relaxed text-[#8F9BB0]">{project.seo.description}</p>
              </div>
              <div>
                <div className="text-xs text-[#5D697E]">Hashtags</div>
                <p className="mt-0.5 font-mono text-xs text-[#8F9BB0]">{project.seo.hashtags.join('  ')}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
