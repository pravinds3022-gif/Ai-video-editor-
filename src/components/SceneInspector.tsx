import { Sliders, Volume2 } from "lucide-react";
import { CHARACTER_NAMES } from "../data/storyTemplates";
import {
  ACTION_NAMES,
  CAMERA_NAMES,
  ENV_NAMES,
  EXPRESSION_NAMES,
  PROP_NAMES,
  SFX_NAMES,
  UI_LABELS,
} from "../data/uiLabels";
import { audioEngine } from "../engine/audioEngine";
import type {
  CameraPreset,
  CharacterAction,
  CharacterPreset,
  FacialExpression,
  Language,
  PropType,
  SceneEnvironment,
  SceneItem,
  SfxPreset,
  SubtitleStyle,
} from "../types/studio";

interface SceneInspectorProps {
  scene: SceneItem;
  language: Language;
  uiLang: Language;
  voicePitch: number;
  voiceRate: number;
  onUpdateScene: (patch: Partial<SceneItem>) => void;
}

const CHARACTER_PRESETS: CharacterPreset[] = [
  "classic_sketch",
  "hoodie_cap",
  "suit_hero",
  "raincoat",
  "caveman",
  "police",
  "cowboy",
  "chotu",
  "golu",
  "raja",
  "pari",
  "rockstar",
  "guruji",
];

const COLOR_SWATCHES = [
  "#84CC16",
  "#F59E0B",
  "#38BDF8",
  "#EF4444",
  "#EC4899",
  "#10B981",
  "#A855F7",
];

export function SceneInspector({
  scene,
  language,
  uiLang,
  voicePitch,
  voiceRate,
  onUpdateScene,
}: SceneInspectorProps) {
  const labels = UI_LABELS[uiLang];

  return (
    <aside className="bg-[#131822] border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-400" />
          <span>{labels.sceneDirector}</span>
        </h2>
        <span className="text-xs font-mono text-slate-400">{scene.durationSec}s</span>
      </div>

      {/* Scene Title */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400">Scene Title</label>
        <input
          type="text"
          value={scene.title}
          onChange={(e) => onUpdateScene({ title: e.target.value })}
          className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Dialogue / Song Lyrics */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-400">
            Dialogue / Song Lyrics
          </label>
          <button
            type="button"
            onClick={() =>
              audioEngine.speakText(scene.dialogue, language, voicePitch, voiceRate)
            }
            className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-3 h-3" />
            <span>Test Voice</span>
          </button>
        </div>
        <textarea
          rows={3}
          value={scene.dialogue}
          onChange={(e) => onUpdateScene({ dialogue: e.target.value })}
          className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Duration & Speaker */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-400 block mb-1">
            Duration ({scene.durationSec}s)
          </label>
          <input
            type="range"
            min={4}
            max={30}
            value={scene.durationSec}
            onChange={(e) => onUpdateScene({ durationSec: Number(e.target.value) })}
            className="w-full accent-amber-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400 block mb-1">Speaker</label>
          <select
            value={scene.speaker}
            onChange={(e) =>
              onUpdateScene({ speaker: e.target.value as "char1" | "char2" | "narrator" })
            }
            className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
          >
            <option value="narrator">Narrator</option>
            <option value="char1">{CHARACTER_NAMES[scene.char1Preset][language]}</option>
            {scene.char2Enabled && (
              <option value="char2">{CHARACTER_NAMES[scene.char2Preset][language]}</option>
            )}
          </select>
        </div>
      </div>

      {/* Background Environment & Subtitle Style */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-xs font-medium text-slate-400 block mb-1">Background</label>
          <select
            value={scene.environment}
            onChange={(e) =>
              onUpdateScene({ environment: e.target.value as SceneEnvironment })
            }
            className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
          >
            {(Object.keys(ENV_NAMES) as SceneEnvironment[]).map((env) => (
              <option key={env} value={env}>
                {ENV_NAMES[env]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-400 block mb-1">
            Caption Style
          </label>
          <select
            value={scene.subtitleStyle}
            onChange={(e) =>
              onUpdateScene({ subtitleStyle: e.target.value as SubtitleStyle })
            }
            className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
          >
            <option value="classic">Cinema Box</option>
            <option value="bubble">Comic Bubble</option>
            <option value="karaoke">Song Karaoke</option>
          </select>
        </div>
      </div>

      {/* Character 1 Controls */}
      <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-200">Character 1</span>
          <div className="flex items-center gap-1">
            {COLOR_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onUpdateScene({ char1Color: c })}
                style={{ backgroundColor: c }}
                className={`w-4 h-4 rounded-full cursor-pointer ${
                  scene.char1Color === c ? "ring-2 ring-white ring-offset-1 ring-offset-[#131822]" : ""
                }`}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={scene.char1Preset}
            onChange={(e) =>
              onUpdateScene({ char1Preset: e.target.value as CharacterPreset })
            }
            className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
          >
            {CHARACTER_PRESETS.map((p) => (
              <option key={p} value={p}>
                {CHARACTER_NAMES[p][language]}
              </option>
            ))}
          </select>

          <select
            value={scene.char1Expression}
            onChange={(e) =>
              onUpdateScene({ char1Expression: e.target.value as FacialExpression })
            }
            className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
          >
            {(Object.keys(EXPRESSION_NAMES) as FacialExpression[]).map((ex) => (
              <option key={ex} value={ex}>
                {EXPRESSION_NAMES[ex]}
              </option>
            ))}
          </select>

          <select
            value={scene.char1Action}
            onChange={(e) =>
              onUpdateScene({ char1Action: e.target.value as CharacterAction })
            }
            className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
          >
            {(Object.keys(ACTION_NAMES) as CharacterAction[]).map((a) => (
              <option key={a} value={a}>
                {ACTION_NAMES[a]}
              </option>
            ))}
          </select>

          <select
            value={scene.char1Prop}
            onChange={(e) => onUpdateScene({ char1Prop: e.target.value as PropType })}
            className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
          >
            {(Object.keys(PROP_NAMES) as PropType[]).map((pr) => (
              <option key={pr} value={pr}>
                {PROP_NAMES[pr]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Character 2 Controls */}
      <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-200">Character 2</span>
          <button
            type="button"
            onClick={() => onUpdateScene({ char2Enabled: !scene.char2Enabled })}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
              scene.char2Enabled
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {scene.char2Enabled ? "Visible" : "Hidden"}
          </button>
        </div>

        {scene.char2Enabled && (
          <>
            <div className="flex items-center gap-1">
              {COLOR_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onUpdateScene({ char2Color: c })}
                  style={{ backgroundColor: c }}
                  className={`w-4 h-4 rounded-full cursor-pointer ${
                    scene.char2Color === c
                      ? "ring-2 ring-white ring-offset-1 ring-offset-[#131822]"
                      : ""
                  }`}
                  aria-label={`Char 2 Color ${c}`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={scene.char2Preset}
                onChange={(e) =>
                  onUpdateScene({ char2Preset: e.target.value as CharacterPreset })
                }
                className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
              >
                {CHARACTER_PRESETS.map((p) => (
                  <option key={p} value={p}>
                    {CHARACTER_NAMES[p][language]}
                  </option>
                ))}
              </select>

              <select
                value={scene.char2Expression}
                onChange={(e) =>
                  onUpdateScene({ char2Expression: e.target.value as FacialExpression })
                }
                className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
              >
                {(Object.keys(EXPRESSION_NAMES) as FacialExpression[]).map((ex) => (
                  <option key={ex} value={ex}>
                    {EXPRESSION_NAMES[ex]}
                  </option>
                ))}
              </select>

              <select
                value={scene.char2Action}
                onChange={(e) =>
                  onUpdateScene({ char2Action: e.target.value as CharacterAction })
                }
                className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
              >
                {(Object.keys(ACTION_NAMES) as CharacterAction[]).map((a) => (
                  <option key={a} value={a}>
                    {ACTION_NAMES[a]}
                  </option>
                ))}
              </select>

              <select
                value={scene.char2Prop}
                onChange={(e) =>
                  onUpdateScene({ char2Prop: e.target.value as PropType })
                }
                className="rounded-lg bg-[#0B0E14] border border-slate-800 px-2 py-1.5 text-xs text-slate-100"
              >
                {(Object.keys(PROP_NAMES) as PropType[]).map((pr) => (
                  <option key={pr} value={pr}>
                    {PROP_NAMES[pr]}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>

      {/* Camera & SFX */}
      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800">
        <div>
          <label className="text-xs font-medium text-slate-400 block mb-1">Camera</label>
          <select
            value={scene.camera}
            onChange={(e) => onUpdateScene({ camera: e.target.value as CameraPreset })}
            className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-2.5 py-2 text-xs text-slate-100"
          >
            {(Object.keys(CAMERA_NAMES) as CameraPreset[]).map((cam) => (
              <option key={cam} value={cam}>
                {CAMERA_NAMES[cam]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-400 block mb-1">Sound FX</label>
          <select
            value={scene.sfx}
            onChange={(e) => {
              const sfx = e.target.value as SfxPreset;
              onUpdateScene({ sfx });
              audioEngine.playSfx(sfx);
            }}
            className="w-full rounded-lg bg-[#0B0E14] border border-slate-800 px-2.5 py-2 text-xs text-slate-100"
          >
            {(Object.keys(SFX_NAMES) as SfxPreset[]).map((sfx) => (
              <option key={sfx} value={sfx}>
                {SFX_NAMES[sfx]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </aside>
  );
}
