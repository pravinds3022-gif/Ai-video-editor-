import { Copy, Plus, Trash2 } from "lucide-react";
import type { Language, SceneItem } from "../types/studio";
import { UI_LABELS } from "../data/uiLabels";

interface TimelineStripProps {
  scenes: SceneItem[];
  activeSceneIndex: number;
  uiLang: Language;
  isExporting: boolean;
  onSelectScene: (idx: number) => void;
  onAddScene: () => void;
  onDuplicateScene: (idx: number) => void;
  onDeleteScene: (idx: number) => void;
}

export function TimelineStrip({
  scenes,
  activeSceneIndex,
  uiLang,
  isExporting,
  onSelectScene,
  onAddScene,
  onDuplicateScene,
  onDeleteScene,
}: TimelineStripProps) {
  const labels = UI_LABELS[uiLang];

  return (
    <div className="bg-[#131822] border border-slate-800 rounded-xl p-3 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Storyboard Timeline</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{scenes.length} scenes</span>
        </div>
        <button
          type="button"
          disabled={isExporting}
          onClick={onAddScene}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5 text-amber-400" />
          <span>{labels.addSceneBtn.replace("+ ", "")}</span>
        </button>
      </div>

      <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1">
        {scenes.map((sc, idx) => {
          const isActive = idx === activeSceneIndex;
          return (
            <div
              key={sc.id}
              onClick={() => !isExporting && onSelectScene(idx)}
              className={`group shrink-0 w-48 rounded-lg border p-2.5 flex flex-col justify-between gap-2 transition-colors cursor-pointer ${
                isActive
                  ? "bg-amber-500/12 border-amber-500"
                  : "bg-[#0B0E14] border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
                <span className={isActive ? "text-amber-400 font-semibold" : ""}>
                  #{idx + 1} · {sc.durationSec}s
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateScene(idx);
                    }}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-100 cursor-pointer"
                    title="Duplicate scene"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  {scenes.length > 1 && (
                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteScene(idx);
                      }}
                      className="p-1 rounded hover:bg-rose-950 text-slate-400 hover:text-rose-300 cursor-pointer"
                      title="Delete scene"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="text-xs font-semibold text-slate-100 truncate">{sc.title}</div>
              <div className="text-[11px] text-slate-400 line-clamp-2 leading-snug">
                {sc.dialogue}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
