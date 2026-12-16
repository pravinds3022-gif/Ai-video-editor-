import { FolderOpen, Plus, Trash2 } from "lucide-react";
import type { CartoonProject } from "../types/studio";

interface SavedProjectsViewProps {
  projects: CartoonProject[];
  activeProjectId: string;
  onLoadProject: (proj: CartoonProject) => void;
  onDeleteProject: (id: string) => void;
  onCreateNew: () => void;
}

export function SavedProjectsView({
  projects,
  activeProjectId,
  onLoadProject,
  onDeleteProject,
  onCreateNew,
}: SavedProjectsViewProps) {
  return (
    <div className="max-w-5xl mx-auto w-full px-4 py-8 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">My Cartoon Videos</h1>
          <p className="text-sm text-slate-400 mt-1">
            Unlimited saved 2D Stickman and 3D Cartoon projects stored locally in your browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Video Project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-[#131822] border border-slate-800 rounded-xl p-10 text-center text-slate-400 text-sm">
          No saved projects yet. Start creating in the Studio and click Save or Export!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((proj) => {
            const totalSec = proj.scenes.reduce((a, s) => a + s.durationSec, 0);
            const mins = Math.floor(totalSec / 60);
            const secs = totalSec % 60;
            const isCurrent = proj.id === activeProjectId;

            return (
              <div
                key={proj.id}
                className={`bg-[#131822] border rounded-xl p-4 flex flex-col justify-between gap-4 ${
                  isCurrent ? "border-amber-500" : "border-slate-800"
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                    <span>{proj.renderMode === "3d_cartoon" ? "3D Cartoon" : "2D Stickman"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{proj.videoFormat === "shorts_9_16" ? "9:16 Shorts" : "16:9 YouTube"}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {mins}:{String(secs).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100 line-clamp-2">{proj.title}</h3>
                  <div className="text-xs text-slate-400">
                    {proj.language.toUpperCase()} · {proj.genre} · {proj.scenes.length} scenes
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => onLoadProject(proj)}
                    className="flex-1 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isCurrent ? "Editing Now" : "Open in Studio"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    className="p-2 rounded-lg bg-[#0B0E14] hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-slate-800 cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
