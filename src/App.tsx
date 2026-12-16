import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Download, Save, Square } from "lucide-react";
import { SceneInspector } from "./components/SceneInspector";
import { SavedProjectsView } from "./components/SavedProjectsView";
import { StageViewport } from "./components/StageViewport";
import { StorySetupPanel } from "./components/StorySetupPanel";
import { TimelineStrip } from "./components/TimelineStrip";
import { audioEngine } from "./engine/audioEngine";
import { startCanvasVideoExport, type VideoExportHandle } from "./engine/videoExporter";
import {
  buildFreeTemplateProject,
  buildViralPackProject,
  CHARACTER_COLORS,
  createUid,
  type ViralPackId,
} from "./data/storyTemplates";
import { UI_LABELS } from "./data/uiLabels";
import type { CartoonProject, Genre, Language, SceneItem } from "./types/studio";

type ActiveTab = "studio" | "library" | "guide";

const STORAGE_KEY = "kathatoon_projects_v1";

function loadSavedProjects(): CartoonProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [savedProjects, setSavedProjects] = useState<CartoonProject[]>(() => loadSavedProjects());
  const [project, setProject] = useState<CartoonProject>(() => {
    const existing = loadSavedProjects();
    if (existing.length > 0) return existing[0];
    return buildFreeTemplateProject({
      language: "marathi",
      genre: "funny",
      renderMode: "2d_stickman",
      videoFormat: "youtube_16_9",
      targetDurationSec: 60,
    });
  });

  const [uiLang, setUiLang] = useState<Language>("marathi");
  const [activeTab, setActiveTab] = useState<ActiveTab>("studio");
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportElapsedSec, setExportElapsedSec] = useState<number>(0);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportHandleRef = useRef<VideoExportHandle | null>(null);

  const totalDurationSec = useMemo(
    () => project.scenes.reduce((acc, s) => acc + s.durationSec, 0),
    [project.scenes],
  );

  // Sync saved projects list in localStorage
  const persistProject = useCallback((projToSave: CartoonProject) => {
    const updatedProj = { ...projToSave, updatedAt: Date.now() };
    setSavedProjects((prev) => {
      const filtered = prev.filter((p) => p.id !== updatedProj.id);
      const next = [updatedProj, ...filtered].slice(0, 30);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors cleanly
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      persistProject(project);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [project, persistProject]);

  // Export progress timer
  useEffect(() => {
    if (!isExporting) return;
    setExportElapsedSec(0);
    const interval = window.setInterval(() => {
      setExportElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isExporting]);

  const handleUpdateProject = useCallback((patch: Partial<CartoonProject>) => {
    setProject((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleUpdateScene = useCallback(
    (patch: Partial<SceneItem>) => {
      setProject((prev) => {
        const nextScenes = prev.scenes.map((sc, i) =>
          i === activeSceneIndex ? { ...sc, ...patch } : sc,
        );
        return { ...prev, scenes: nextScenes };
      });
    },
    [activeSceneIndex],
  );

  const handleApplyFreeTemplate = useCallback(
    (language: Language, genre: Genre, targetDurationSec: number, topic: string) => {
      setIsPlaying(false);
      setAiError(null);
      const fresh = buildFreeTemplateProject({
        language,
        genre,
        renderMode: project.renderMode,
        videoFormat: project.videoFormat,
        targetDurationSec,
        customTopic: topic,
      });
      setProject(fresh);
      setActiveSceneIndex(0);
      setUiLang(language);
    },
    [project.renderMode, project.videoFormat],
  );

  const handleApplyViralPack = useCallback(
    (pack: ViralPackId) => {
      setIsPlaying(false);
      setAiError(null);
      const fresh = buildViralPackProject({
        pack,
        language: project.language,
        renderMode: "2d_stickman",
        videoFormat: project.videoFormat,
      });
      setProject(fresh);
      setActiveSceneIndex(0);
    },
    [project.language, project.videoFormat],
  );

  const handleApplyAiStory = useCallback(
    async (language: Language, genre: Genre, targetDurationSec: number, topic: string) => {
      setIsGeneratingAi(true);
      setAiError(null);
      setIsPlaying(false);

      try {
        const resp = await fetch("/api/generate-story", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic,
            language,
            genre,
            targetDurationSec,
            mode: project.renderMode,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || "Story generation failed.");
        }

        const aiScenes: SceneItem[] = (data.scenes || []).map((sc: Record<string, unknown>) => {
          const c1 = (sc.char1Preset as SceneItem["char1Preset"]) || "chotu";
          const c2 = (sc.char2Preset as SceneItem["char2Preset"]) || "golu";
          return {
            id: createUid(),
            title: String(sc.title || "Scene"),
            dialogue: String(sc.dialogue || ""),
            speaker: (sc.speaker as SceneItem["speaker"]) || "narrator",
            durationSec: Math.max(4, Math.min(30, Number(sc.durationSec) || 8)),
            environment: (sc.environment as SceneItem["environment"]) || "village",
            char1Preset: c1,
            char1Color: CHARACTER_COLORS[c1],
            char1Action: (sc.char1Action as SceneItem["char1Action"]) || "talk",
            char1Expression: (sc.char1Expression as SceneItem["char1Expression"]) || "happy",
            char1Prop: (sc.char1Prop as SceneItem["char1Prop"]) || "none",
            char2Enabled: Boolean(sc.char2Enabled),
            char2Preset: c2,
            char2Color: CHARACTER_COLORS[c2],
            char2Action: (sc.char2Action as SceneItem["char2Action"]) || "idle",
            char2Expression: (sc.char2Expression as SceneItem["char2Expression"]) || "happy",
            char2Prop: (sc.char2Prop as SceneItem["char2Prop"]) || "none",
            camera: (sc.camera as SceneItem["camera"]) || "wide",
            sfx: (sc.sfx as SceneItem["sfx"]) || "none",
            subtitleStyle:
              genre === "song" ? "karaoke" : genre === "funny" ? "bubble" : "classic",
          };
        });

        if (aiScenes.length === 0) {
          throw new Error("AI returned an empty storyboard. Please try Free Template.");
        }

        setProject((prev) => ({
          ...prev,
          id: `proj_${Date.now().toString(36)}`,
          title: String(data.projectTitle || topic),
          language,
          genre,
          musicMood: data.musicMood || prev.musicMood,
          scenes: aiScenes,
          updatedAt: Date.now(),
        }));
        setActiveSceneIndex(0);
        setUiLang(language);
      } catch (err: unknown) {
        setAiError(
          err instanceof Error
            ? err.message
            : "Could not reach AI story generator. Use Free Template anytime!",
        );
      } finally {
        setIsGeneratingAi(false);
      }
    },
    [project.renderMode],
  );

  const handleAddScene = useCallback(() => {
    const current = project.scenes[activeSceneIndex] ?? project.scenes[0];
    const newScene: SceneItem = {
      ...current,
      id: createUid(),
      title: `Scene ${project.scenes.length + 1}`,
      dialogue:
        project.language === "marathi"
          ? "नवीन संवाद किंवा गाण्याची ओळ येथे लिहा..."
          : project.language === "hindi"
            ? "यहाँ नया संवाद या गाने की लाइन लिखें..."
            : "Write your next scene dialogue or lyrics here...",
    };
    setProject((prev) => ({ ...prev, scenes: [...prev.scenes, newScene] }));
    setActiveSceneIndex(project.scenes.length);
  }, [project.scenes, project.language, activeSceneIndex]);

  const handleDuplicateScene = useCallback(
    (idx: number) => {
      const target = project.scenes[idx];
      if (!target) return;
      const copy: SceneItem = {
        ...target,
        id: createUid(),
        title: `${target.title} (Copy)`,
      };
      setProject((prev) => {
        const next = [...prev.scenes];
        next.splice(idx + 1, 0, copy);
        return { ...prev, scenes: next };
      });
      setActiveSceneIndex(idx + 1);
    },
    [project.scenes],
  );

  const handleDeleteScene = useCallback(
    (idx: number) => {
      if (project.scenes.length <= 1) return;
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.filter((_, i) => i !== idx),
      }));
      setActiveSceneIndex((prevIdx) => Math.max(0, Math.min(prevIdx, project.scenes.length - 2)));
    },
    [project.scenes.length],
  );

  const stopExport = useCallback(() => {
    exportHandleRef.current?.stop();
    exportHandleRef.current = null;
    setIsExporting(false);
    setIsPlaying(false);
    audioEngine.stopMusic();
    audioEngine.stopSpeech();
  }, []);

  const handleStartExport = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setActiveTab("studio");
    setExportMessage(null);
    setActiveSceneIndex(0);
    setIsExporting(true);
    setIsPlaying(true);

    const safeName = project.title
      .replace(/[^a-zA-Z0-9\u0900-\u097F_-]+/g, "_")
      .slice(0, 40);

    exportHandleRef.current = startCanvasVideoExport({
      canvas,
      filename: `${safeName || "KathaToon"}_${project.videoFormat}.webm`,
      includeAudio: project.musicMood !== "none",
      onComplete: () => {
        setExportMessage(
          "Video downloaded (.webm)! Ready to upload directly to YouTube & YouTube Shorts.",
        );
      },
      onError: (msg) => {
        setExportMessage(msg);
        setIsExporting(false);
        setIsPlaying(false);
      },
    });
  }, [project.title, project.videoFormat, project.musicMood]);

  const currentScene = project.scenes[activeSceneIndex] ?? project.scenes[0];
  const labels = UI_LABELS[uiLang];

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="h-16 px-6 border-b border-slate-800 bg-[#0B0E14] flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab("studio");
          }}
          className="text-lg font-extrabold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
        >
          KathaToon Studio
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          <button
            type="button"
            onClick={() => setActiveTab("studio")}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
              activeTab === "studio"
                ? "text-amber-400 border-b-2 border-amber-400"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            {labels.navStudio}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("library")}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
              activeTab === "library"
                ? "text-amber-400 border-b-2 border-amber-400"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            {labels.navLibrary} ({savedProjects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
              activeTab === "guide"
                ? "text-amber-400 border-b-2 border-amber-400"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            {labels.navGuide}
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          {isExporting ? (
            <button
              type="button"
              onClick={stopExport}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{labels.stopExportBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartExport}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{labels.exportBtn}</span>
            </button>
          )}
        </div>
      </header>

      {/* Secondary Workspace Bar (Language switcher + Title + Save) */}
      <div className="px-6 py-2.5 border-b border-slate-800/80 bg-[#10141D] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[220px]">
          <input
            type="text"
            value={project.title}
            onChange={(e) => handleUpdateProject({ title: e.target.value })}
            aria-label="Project title"
            className="bg-transparent border border-transparent hover:border-slate-700 focus:border-amber-500 focus:bg-[#0B0E14] rounded-md px-2.5 py-1 text-sm font-bold text-slate-100 focus:outline-none w-full max-w-md"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-[#0B0E14] p-1 rounded-lg border border-slate-800">
            {(
              [
                { id: "marathi", label: "मराठी UI" },
                { id: "hindi", label: "हिन्दी UI" },
                { id: "english", label: "English UI" },
              ] as const
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setUiLang(l.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  uiLang === l.id
                    ? "bg-slate-800 text-amber-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => persistProject(project)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Export Notice Banner */}
      {exportMessage && (
        <div className="mx-6 mt-4 px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 text-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{exportMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportMessage(null)}
            className="text-emerald-300 hover:text-white font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content */}
      {activeTab === "studio" && (
        <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)_310px] gap-5 items-start">
          <StorySetupPanel
            project={project}
            uiLang={uiLang}
            onUpdateProject={handleUpdateProject}
            onApplyFreeTemplate={handleApplyFreeTemplate}
            onApplyViralPack={handleApplyViralPack}
            onApplyAiStory={handleApplyAiStory}
            isGeneratingAi={isGeneratingAi}
            aiError={aiError}
          />

          <div className="flex flex-col gap-4 min-w-0">
            <StageViewport
              project={project}
              activeSceneIndex={activeSceneIndex}
              isPlaying={isPlaying}
              isExporting={isExporting}
              exportElapsedSec={exportElapsedSec}
              totalDurationSec={totalDurationSec}
              onSelectScene={setActiveSceneIndex}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onRestart={() => {
                setIsPlaying(false);
                setActiveSceneIndex(0);
              }}
              onExportCompleteAutoStop={stopExport}
              canvasRef={canvasRef}
            />

            <TimelineStrip
              scenes={project.scenes}
              activeSceneIndex={activeSceneIndex}
              uiLang={uiLang}
              isExporting={isExporting}
              onSelectScene={setActiveSceneIndex}
              onAddScene={handleAddScene}
              onDuplicateScene={handleDuplicateScene}
              onDeleteScene={handleDeleteScene}
            />
          </div>

          {currentScene && (
            <SceneInspector
              scene={currentScene}
              language={project.language}
              uiLang={uiLang}
              voicePitch={project.voicePitch}
              voiceRate={project.voiceRate}
              onUpdateScene={handleUpdateScene}
            />
          )}
        </main>
      )}

      {activeTab === "library" && (
        <SavedProjectsView
          projects={savedProjects}
          activeProjectId={project.id}
          onLoadProject={(proj) => {
            setIsPlaying(false);
            setProject(proj);
            setActiveSceneIndex(0);
            setActiveTab("studio");
          }}
          onDeleteProject={(id) => {
            setSavedProjects((prev) => {
              const next = prev.filter((p) => p.id !== id);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
              return next;
            });
          }}
          onCreateNew={() => {
            const fresh = buildFreeTemplateProject({
              language: project.language,
              genre: project.genre,
              renderMode: project.renderMode,
              videoFormat: project.videoFormat,
              targetDurationSec: 60,
            });
            setProject(fresh);
            setActiveSceneIndex(0);
            setActiveTab("studio");
          }}
        />
      )}

      {activeTab === "guide" && (
        <section className="max-w-4xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
          <div className="border-b border-slate-800 pb-4">
            <h1 className="text-2xl font-bold text-slate-100">
              YouTube &amp; Shorts Free Creator Guide
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              How to create unlimited 1 to 5 minute 2D Stickman and 3D Cartoon videos for free.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#131822] border border-slate-800 rounded-xl p-5 flex flex-col gap-2">
              <h2 className="text-base font-bold text-amber-400">01. 100% Free &amp; Unlimited</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Every 2D Stickman and 3D Cartoon scene renders directly in your browser with no
                watermarks, no daily limits, and no paid subscriptions.
              </p>
            </div>
            <div className="bg-[#131822] border border-slate-800 rounded-xl p-5 flex flex-col gap-2">
              <h2 className="text-base font-bold text-amber-400">02. 1 to 5 Minute Episodes</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Choose 1 Min, 2 Min, 3 Min, or 5 Min in Video Setup, or click + Add Scene on the
                timeline to build long stories, history episodes, or rhymes.
              </p>
            </div>
            <div className="bg-[#131822] border border-slate-800 rounded-xl p-5 flex flex-col gap-2">
              <h2 className="text-base font-bold text-amber-400">03. Marathi, Hindi &amp; English</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Subtitles, karaoke song lyrics, and built-in Voiceover support Marathi, Hindi, and
                English Devanagari &amp; Latin text seamlessly.
              </p>
            </div>
            <div className="bg-[#131822] border border-slate-800 rounded-xl p-5 flex flex-col gap-2">
              <h2 className="text-base font-bold text-amber-400">04. Direct YouTube Upload</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Click Export Video to download your .webm HD video file with baked-in subtitles,
                animations, sound effects, and background music ready for YouTube &amp; Shorts.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
