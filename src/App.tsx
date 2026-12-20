import { useEffect, useMemo, useState } from 'react';
import { BlueprintView } from './components/BlueprintView';
import { ProjectsView } from './components/ProjectsView';
import { StoryboardView } from './components/StoryboardView';
import { StudioHeader } from './components/StudioHeader';
import { StudioInputView } from './components/StudioInputView';
import { VoiceLabView } from './components/VoiceLabView';
import {
  DEFAULT_INPUT,
  DEFAULT_SPEAKERS,
  INITIAL_CREDITS,
  INITIAL_PROJECTS,
  INITIAL_TRANSACTIONS,
  STYLE_ASSETS,
  STYLE_SEQUENCE_URLS,
  estimateCredits,
} from './data/presets';
import {
  AppView,
  CreditTransaction,
  SceneItem,
  VideoInputConfig,
  VideoProject,
  VoiceProfile,
} from './types';
import { base64ToDataUrl } from './utils/audio';

const STORAGE_KEY_PROJECTS = 'autoreel_projects_v1';
const STORAGE_KEY_CREDITS = 'autoreel_credits_v1';
const STORAGE_KEY_TX = 'autoreel_tx_v1';
async function readApiJson(res: Response): Promise<any> {
  const raw = await res.text();
  let data: any;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    const preview = raw.replace(/<[^>]*>/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 180);
    throw new Error(
      `Server returned a non-JSON response (HTTP ${res.status}). ${preview || 'Please check the Vercel function logs.'}`
    );
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (HTTP ${res.status}).`);
  }
  return data;
}


function loadProjects(): VideoProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROJECTS);
    if (!raw) return INITIAL_PROJECTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PROJECTS;
  } catch {
    return INITIAL_PROJECTS;
  }
}

function loadCredits(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CREDITS);
    const num = raw ? Number(raw) : NaN;
    return Number.isFinite(num) && num >= 0 ? num : INITIAL_CREDITS;
  } catch {
    return INITIAL_CREDITS;
  }
}

function loadTransactions(): CreditTransaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TX);
    if (!raw) return INITIAL_TRANSACTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TRANSACTIONS;
  } catch {
    return INITIAL_TRANSACTIONS;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('studio');
  const [projects, setProjects] = useState<VideoProject[]>(loadProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(() => loadProjects()[0]?.id || INITIAL_PROJECTS[0].id);
  const [input, setInput] = useState<VideoInputConfig>(DEFAULT_INPUT);
  const [speakers, setSpeakers] = useState<VoiceProfile[]>(DEFAULT_SPEAKERS);
  const [credits, setCredits] = useState<number>(loadCredits);
  const [transactions, setTransactions] = useState<CreditTransaction[]>(loadTransactions);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  // Persist projects (strip heavy transient base64 audio to stay comfortably under localStorage quota)
  useEffect(() => {
    try {
      const compact = projects.map((proj) => ({
        ...proj,
        scenes: proj.scenes.map(({ audioDataUrl: _audio, ...rest }) => rest),
      }));
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CREDITS, String(credits));
    } catch {
      // Ignore
    }
  }, [credits]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactions.slice(0, 40)));
    } catch {
      // Ignore
    }
  }, [transactions]);

  const handleAuditionHook = async (sampleText: string): Promise<string | null> => {
    const primary = speakers[0];
    const res = await fetch('/api/voice-preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'single',
        text: sampleText,
        language: input.language,
        voice: primary.geminiVoice,
        gender: primary.gender,
        ageRange: primary.ageRange,
        accent: primary.accent,
        speakingStyle: primary.speakingStyle,
        emotion: primary.emotion,
        speed: primary.speed,
        pitch: primary.pitch,
        customPersona: primary.customPersona,
        expressive: true,
      }),
    });
    const data = await readApiJson(res);
    return base64ToDataUrl(data.audioBase64, data.mimeType || 'audio/wav');
  };

  const handleGenerateProject = async () => {
    setIsGenerating(true);
    setGenError(null);
    const cost = estimateCredits(input);

    try {
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: input.topic,
          targetAudience: input.targetAudience,
          videoLengthSeconds: input.videoLengthSeconds,
          style: input.style,
          language: input.language,
          tone: input.tone,
          aspectRatio: input.aspectRatio,
          musicPreference: input.musicPreference,
          speakerMode: input.speakerMode,
          speakers: speakers.map((s) => ({ name: s.speakerName })),
          brandNotes: input.referenceNotes,
        }),
      });
      const data = await readApiJson(res);

      const generated = data.script;
      const primaryVisual = STYLE_ASSETS[input.style].url;
      const projectId = `proj-${Date.now()}`;

      const builtScenes: SceneItem[] = (generated.scenes || []).map((sc: Record<string, unknown>, idx: number) => ({
        id: `${projectId}-sc-${idx + 1}`,
        index: Number(sc.index) || idx + 1,
        headline: String(sc.headline || `Scene ${idx + 1}`),
        speaker: String(sc.speaker || speakers[0].speakerName),
        durationSec: Math.max(4, Number(sc.durationSec) || 10),
        emotion: String(sc.emotion || speakers[0].emotion),
        pauseCue: String(sc.pauseCue || 'Natural breathing pause'),
        narration: String(sc.narration || ''),
        visualPrompt: String(sc.visualPrompt || ''),
        cameraMotion:
          sc.cameraMotion === 'pan-right' || sc.cameraMotion === 'zoom-out' ? sc.cameraMotion : 'zoom-in',
        transition: String(sc.transition || 'Crossfade'),
        emphasisWords: Array.isArray(sc.emphasisWords) ? sc.emphasisWords.map(String) : [],
        visualUrl: idx === 0 ? primaryVisual : STYLE_SEQUENCE_URLS[idx % STYLE_SEQUENCE_URLS.length],
      }));

      const newProject: VideoProject = {
        id: projectId,
        title: String(generated.title || 'Untitled AutoReel Video'),
        hookLine: String(generated.hookLine || ''),
        summary: String(generated.summary || ''),
        characterBible: String(generated.characterBible || input.referenceNotes),
        estimatedMusicBpm: Number(generated.estimatedMusicBpm) || 96,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        creditsUsed: cost.total,
        input: { ...input },
        speakers: speakers.map((s) => ({ ...s })),
        scenes: builtScenes,
        seo: {
          title: String(generated.seo?.title || generated.title || 'Untitled Video'),
          description: String(generated.seo?.description || ''),
          hashtags: Array.isArray(generated.seo?.hashtags) ? generated.seo.hashtags.map(String) : [],
          thumbnailHeadline: String(generated.seo?.thumbnailHeadline || 'WATCH THIS'),
          thumbnailConcept: String(generated.seo?.thumbnailConcept || ''),
        },
      };

      setProjects((prev) => [newProject, ...prev]);
      setActiveProjectId(newProject.id);
      setCredits((prev) => Math.max(0, prev - cost.total));
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          timestamp: new Date().toISOString(),
          label: `Generated ${builtScenes.length}-scene ${input.style} package`,
          delta: -cost.total,
          projectTitle: newProject.title,
        },
        ...prev,
      ]);
      setActiveView('storyboard');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate video package.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateProject = (next: VideoProject) => {
    setProjects((prev) => prev.map((p) => (p.id === next.id ? next : p)));
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => {
      const remaining = prev.filter((p) => p.id !== id);
      if (id === activeProjectId && remaining[0]) {
        setActiveProjectId(remaining[0].id);
      }
      return remaining;
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0E14] text-[#EDF1F7]">
      <StudioHeader
        activeView={activeView}
        onSelectView={setActiveView}
        onNewVideo={() => {
          setGenError(null);
          setActiveView('studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {activeView === 'studio' && (
          <StudioInputView
            input={input}
            speakers={speakers}
            credits={credits}
            isGenerating={isGenerating}
            error={genError}
            onChangeInput={setInput}
            onGenerate={handleGenerateProject}
            onOpenVoiceLab={() => setActiveView('voice')}
            onOpenBlueprint={() => setActiveView('blueprint')}
            onAuditionHook={handleAuditionHook}
          />
        )}

        {activeView === 'voice' && (
          <VoiceLabView
            speakers={speakers}
            language={input.language}
            speakerMode={input.speakerMode}
            onChangeSpeakers={setSpeakers}
            onChangeLanguage={(lang) => setInput((prev) => ({ ...prev, language: lang }))}
            onChangeSpeakerMode={(mode) => setInput((prev) => ({ ...prev, speakerMode: mode }))}
          />
        )}

        {activeView === 'storyboard' && activeProject && (
          <StoryboardView
            project={activeProject}
            onUpdateProject={handleUpdateProject}
            onBackToStudio={() => setActiveView('studio')}
          />
        )}

        {activeView === 'projects' && (
          <ProjectsView
            projects={projects}
            activeProjectId={activeProjectId}
            credits={credits}
            transactions={transactions}
            onOpenProject={(id) => {
              setActiveProjectId(id);
              setActiveView('storyboard');
            }}
            onDeleteProject={handleDeleteProject}
            onNewVideo={() => setActiveView('studio')}
          />
        )}

        {activeView === 'blueprint' && <BlueprintView />}
      </main>

      <footer className="mt-12 border-t border-[#232C3D] py-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#5D697E] sm:px-6 lg:px-8">
          <span>AutoReel Studio · Topic2Video</span>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => setActiveView('voice')} className="cursor-pointer hover:text-[#EDF1F7]">
              Voice Lab
            </button>
            <button type="button" onClick={() => setActiveView('blueprint')} className="cursor-pointer hover:text-[#EDF1F7]">
              PRD & Architecture
            </button>
            <button type="button" onClick={() => setActiveView('projects')} className="cursor-pointer hover:text-[#EDF1F7]">
              Credit Ledger
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
