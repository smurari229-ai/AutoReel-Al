import { SceneItem, VideoProject } from '../types';

export function base64ToDataUrl(base64: string, mimeType = 'audio/wav'): string {
  return `data:${mimeType};base64,${base64}`;
}

export function formatTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatSrtTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function cleanNarrationForDisplay(text: string): string {
  return text
    .replace(/<breath>/gi, '')
    .replace(/<laugh>/gi, '')
    .replace(/<gasp>/gi, '')
    .replace(/\|([^|]+)\|/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildSrtContent(scenes: SceneItem[]): string {
  let cursor = 0;
  return scenes
    .map((scene, idx) => {
      const dur = scene.audioDurationSec || scene.durationSec || 8;
      const start = cursor;
      const end = cursor + dur;
      cursor = end;
      return `${idx + 1}\n${formatSrtTime(start)} --> ${formatSrtTime(end)}\n${cleanNarrationForDisplay(scene.narration)}\n`;
    })
    .join('\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportProjectBundle(project: VideoProject) {
  const safeSlug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'autoreel-project';
  const stripped = {
    ...project,
    scenes: project.scenes.map(({ audioDataUrl: _omit, ...rest }) => rest),
  };
  downloadTextFile(`${safeSlug}.json`, JSON.stringify(stripped, null, 2), 'application/json');
}

export async function exportThumbnailPng(options: {
  imageUrl: string;
  headline: string;
  subline: string;
  brandColor: string;
  brandName: string;
}): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base background fallback
  ctx.fillStyle = '#0B0E14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = options.imageUrl;
    });
    const ratio = Math.max(canvas.width / img.width, canvas.height / img.height);
    const w = img.width * ratio;
    const h = img.height * ratio;
    ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  } catch {
    // Keep clean gradient fallback if image fails
  }

  // Contrast scrim
  const grad = ctx.createLinearGradient(0, 0, canvas.width * 0.85, canvas.height);
  grad.addColorStop(0, 'rgba(11, 14, 20, 0.90)');
  grad.addColorStop(0.55, 'rgba(11, 14, 20, 0.55)');
  grad.addColorStop(1, 'rgba(11, 14, 20, 0.20)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle accent rule
  ctx.fillStyle = options.brandColor || '#E05A2B';
  ctx.fillRect(72, 232, 86, 8);

  // Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 108px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(options.headline.toUpperCase().slice(0, 22), 72, 266, 1080);

  // Subline
  ctx.fillStyle = 'rgba(237, 241, 247, 0.92)';
  ctx.font = '500 34px "DM Sans", system-ui, sans-serif';
  ctx.fillText(options.subline.slice(0, 62), 72, 412, 980);

  // Brand footer
  ctx.fillStyle = 'rgba(237, 241, 247, 0.72)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(options.brandName || 'AUTOREEL STUDIO', 72, 620);

  const link = document.createElement('a');
  link.download = `thumbnail-${options.headline.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'autoreel'}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Lightweight ambient Web Audio underscore controller to demonstrate
 * genuine real-time sidechain volume ducking when voiceover plays.
 */
class AmbientDuckingBed {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private active = false;

  start(ducked: boolean) {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;

      this.oscA = this.ctx.createOscillator();
      this.oscB = this.ctx.createOscillator();
      this.oscA.type = 'sine';
      this.oscB.type = 'triangle';
      this.oscA.frequency.value = 110;
      this.oscB.frequency.value = 164.81;

      const oscBGain = this.ctx.createGain();
      oscBGain.gain.value = 0.28;

      this.oscA.connect(filter);
      this.oscB.connect(oscBGain);
      oscBGain.connect(filter);
      filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = 0.0001;
      this.oscA.start();
      this.oscB.start();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.active = true;
    this.setDucked(ducked);
  }

  setDucked(ducked: boolean) {
    if (!this.ctx || !this.masterGain || !this.active) return;
    const now = this.ctx.currentTime;
    const target = ducked ? 0.018 : 0.075;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, ducked ? 0.09 : 0.28);
  }

  stop() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
    this.active = false;
  }
}

export const ambientBed = new AmbientDuckingBed();
