import { useState } from "react";
import { Film, Music, Sparkles, Volume2, Wand2 } from "lucide-react";
import { type ViralPackId } from "../data/storyTemplates";
import { GENRE_NAMES, MUSIC_NAMES, UI_LABELS } from "../data/uiLabels";
import type {
  CartoonProject,
  Genre,
  Language,
  MusicMood,
  RenderMode,
  StickmanArtStyle,
  VideoFormat,
} from "../types/studio";

interface StorySetupPanelProps {
  project: CartoonProject;
  uiLang: Language;
  onUpdateProject: (patch: Partial<CartoonProject>) => void;
  onApplyFreeTemplate: (
    language: Language,
    genre: Genre,
    targetDurationSec: number,
    topic: string,
  ) => void;
  onApplyViralPack: (pack: ViralPackId) => void;
  onApplyAiStory: (
    language: Language,
    genre: Genre,
    targetDurationSec: number,
    topic: string,
  ) => Promise<void>;
  isGeneratingAi: boolean;
  aiError: string | null;
}

const DURATION_PRESETS = [
  { label: "30s", sec: 30 },
  { label: "60s", sec: 60 },
  { label: "1 Min", sec: 60 },
  { label: "2 Min", sec: 120 },
  { label: "3 Min", sec: 180 },
  { label: "5 Min", sec: 300 },
];

const VIRAL_PACKS: Array<{ id: ViralPackId; label: string }> = [
  { id: "shower_horror", label: "Shower Monster" },
  { id: "rainy_boss", label: "Rainy Neon Walk" },
  { id: "ice_age_history", label: "Ice Age -40°/+20°" },
  { id: "gym_juggle_chaos", label: "Barbell & Chickens" },
];

export function StorySetupPanel({
  project,
  uiLang,
  onUpdateProject,
  onApplyFreeTemplate,
  onApplyViralPack,
  onApplyAiStory,
  isGeneratingAi,
  aiError,
}: StorySetupPanelProps) {
  const [targetSec, setTargetSec] = useState<number>(60);
  const [topic, setTopic] = useState<string>("");
  const labels = UI_LABELS[uiLang];

  return (
    <aside className="bg-[#131822] border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Film className="w-4 h-4 text-amber-400" />
          <span>{labels.videoSetup}</span>
        </h2>
        <span className="text-xs text-slate-400">Free · Unlimited</span>
      </div>

      {/* 2D Stickman vs 3D Cartoon */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-400">Animation Style</span>
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0E14] rounded-lg border border-slate-800">
          {(["2d_stickman", "3d_cartoon"] as RenderMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdateProject({ renderMode: mode })}
              className={`py-2 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                project.renderMode === mode
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {mode === "2d_stickman" ? labels.mode2d : labels.mode3d}
            </button>
          ))}
        </div>
      </div>

      {/* Stickman Art Style (when in 2D mode) */}
      {project.renderMode === "2d_stickman" && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-400">2D Stickman Look</span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0E14] rounded-lg border border-slate-800">
            {(
              [
                { id: "sketch_paper", label: "Sketch Paper" },
                { id: "comic_ink", label: "Comic Ink" },
              ] as Array<{ id: StickmanArtStyle; label: string }>
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onUpdateProject({ artStyle: s.id })}
                className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  project.artStyle === s.id
                    ? "bg-slate-200 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* YouTube 16:9 vs Shorts 9:16 */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-400">YouTube Format</span>
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0E14] rounded-lg border border-slate-800">
          {(["youtube_16_9", "shorts_9_16"] as VideoFormat[]).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => onUpdateProject({ videoFormat: fmt })}
              className={`py-2 px-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                project.videoFormat === fmt
                  ? "bg-slate-200 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {fmt === "youtube_16_9" ? labels.formatYoutube : labels.formatShorts}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Viral Stickman Packs */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-400">Viral Stickman Presets</span>
        <div className="grid grid-cols-2 gap-1.5">
          {VIRAL_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              onClick={() => onApplyViralPack(pack.id)}
              className="py-1.5 px-2 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-800 hover:border-amber-500/60 text-[11px] font-medium text-slate-200 text-left truncate cursor-pointer transition-colors"
            >
              {pack.label}
            </button>
          ))}
        </div>
      </div>

      {/* Language: Marathi / Hindi / English */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-400">{labels.languageLabel}</span>
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0E14] rounded-lg border border-slate-800">
          {(
            [
              { id: "marathi", label: "मराठी" },
              { id: "hindi", label: "हिन्दी" },
              { id: "english", label: "English" },
            ] as const
          ).map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => onUpdateProject({ language: lang.id })}
              className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                project.language === lang.id
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Genre: Funny, Story, History, Children, Song */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-400">{labels.genreLabel}</span>
        <div className="grid grid-cols-2 gap-1.5">
          {(["funny", "story", "history", "children", "song"] as Genre[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onUpdateProject({ genre: g })}
              className={`py-2 px-2.5 text-xs font-medium rounded-lg border text-left transition-colors truncate cursor-pointer ${
                project.genre === g
                  ? "bg-amber-500/15 border-amber-500 text-amber-300"
                  : "bg-[#0B0E14] border-slate-800 text-slate-300 hover:border-slate-700"
              }`}
            >
              {GENRE_NAMES[g][uiLang]}
            </button>
          ))}
        </div>
      </div>

      {/* Target Duration (Shorts 30s to 5 Min) */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-400">{labels.durationLabel}</span>
        <div className="grid grid-cols-3 gap-1.5">
          {DURATION_PRESETS.map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => setTargetSec(d.sec)}
              className={`py-1.5 px-2 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                targetSec === d.sec
                  ? "bg-slate-200 text-slate-950 border-slate-200 font-semibold"
                  : "bg-[#0B0E14] border-slate-800 text-slate-300 hover:border-slate-700"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Topic & Story Generators */}
      <div className="flex flex-col gap-2 pt-1 border-t border-slate-800">
        <label className="text-xs font-medium text-slate-400" htmlFor="story-topic">
          Story / Song Topic
        </label>
        <textarea
          id="story-topic"
          rows={2}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={labels.topicPlaceholder}
          className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
        />

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() =>
              onApplyFreeTemplate(project.language, project.genre, targetSec, topic)
            }
            className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-white text-slate-950 text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{labels.generateFreeBtn}</span>
          </button>

          <button
            type="button"
            disabled={isGeneratingAi || !topic.trim()}
            onClick={() =>
              void onApplyAiStory(project.language, project.genre, targetSec, topic)
            }
            className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isGeneratingAi ? "Generating..." : labels.generateAiBtn}</span>
          </button>
        </div>

        {aiError && (
          <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-800/60 rounded-lg p-2">
            {aiError}
          </p>
        )}
      </div>

      {/* Audio & Music Settings */}
      <div className="flex flex-col gap-3 pt-2 border-t border-slate-800">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
            <Music className="w-3.5 h-3.5 text-amber-400" />
            <span>{labels.musicLabel}</span>
          </label>
          <select
            value={project.musicMood}
            onChange={(e) => onUpdateProject({ musicMood: e.target.value as MusicMood })}
            className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
          >
            {(Object.keys(MUSIC_NAMES) as MusicMood[]).map((m) => (
              <option key={m} value={m}>
                {MUSIC_NAMES[m]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-amber-400" />
            <span>{labels.voiceLabel}</span>
          </span>
          <button
            type="button"
            onClick={() => onUpdateProject({ voiceEnabled: !project.voiceEnabled })}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              project.voiceEnabled
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {project.voiceEnabled ? "ON" : "OFF"}
          </button>
        </div>

        {project.voiceEnabled && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Pitch ({project.voicePitch.toFixed(1)})
              </label>
              <input
                type="range"
                min="0.7"
                max="1.5"
                step="0.1"
                value={project.voicePitch}
                onChange={(e) => onUpdateProject({ voicePitch: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                Speed ({project.voiceRate.toFixed(1)}x)
              </label>
              <input
                type="range"
                min="0.8"
                max="1.3"
                step="0.1"
                value={project.voiceRate}
                onChange={(e) => onUpdateProject({ voiceRate: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
