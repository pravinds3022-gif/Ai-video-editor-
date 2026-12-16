import { useEffect, useRef } from "react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Cartoon3DEngine } from "../engine/cartoon3dEngine";
import { renderStickmanFrame } from "../engine/stickman2dRenderer";
import { audioEngine } from "../engine/audioEngine";
import type { CartoonProject } from "../types/studio";

interface StageViewportProps {
  project: CartoonProject;
  activeSceneIndex: number;
  isPlaying: boolean;
  isExporting: boolean;
  exportElapsedSec: number;
  totalDurationSec: number;
  onSelectScene: (idx: number) => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  onExportCompleteAutoStop: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

function formatSec(total: number): string {
  const s = Math.max(0, Math.floor(total));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function StageViewport({
  project,
  activeSceneIndex,
  isPlaying,
  isExporting,
  exportElapsedSec,
  totalDurationSec,
  onSelectScene,
  onTogglePlay,
  onRestart,
  onExportCompleteAutoStop,
  canvasRef,
}: StageViewportProps) {
  const engine3dRef = useRef<Cartoon3DEngine | null>(null);
  const sceneElapsedRef = useRef<number>(0);
  const projectRef = useRef(project);
  const activeIdxRef = useRef(activeSceneIndex);
  const isPlayingRef = useRef(isPlaying);
  const isExportingRef = useRef(isExporting);
  const lastSpokenSceneIdRef = useRef<string>("");

  projectRef.current = project;
  activeIdxRef.current = activeSceneIndex;
  isPlayingRef.current = isPlaying;
  isExportingRef.current = isExporting;

  const isShorts = project.videoFormat === "shorts_9_16";
  const canvasW = isShorts ? 720 : 1280;
  const canvasH = isShorts ? 1280 : 720;

  // Reset elapsed timer when user jumps scenes manually while paused
  useEffect(() => {
    sceneElapsedRef.current = 0;
  }, [activeSceneIndex]);

  // Handle voiceover + music + SFX lifecycle on play/scene change
  useEffect(() => {
    const currentScene = project.scenes[activeSceneIndex];
    if (!currentScene) return;

    if (isPlaying) {
      if (lastSpokenSceneIdRef.current !== currentScene.id) {
        lastSpokenSceneIdRef.current = currentScene.id;
        audioEngine.playSfx(currentScene.sfx);
        if (project.voiceEnabled && !isExporting) {
          audioEngine.speakText(
            currentScene.dialogue,
            project.language,
            project.voicePitch,
            project.voiceRate,
          );
        }
      }
    } else {
      lastSpokenSceneIdRef.current = "";
      audioEngine.stopSpeech();
    }
  }, [
    isPlaying,
    activeSceneIndex,
    project.scenes,
    project.voiceEnabled,
    project.language,
    project.voicePitch,
    project.voiceRate,
    isExporting,
  ]);

  useEffect(() => {
    if (isPlaying) {
      audioEngine.startMusic(project.musicMood);
    } else {
      audioEngine.stopMusic();
    }
    return () => {
      audioEngine.stopMusic();
    };
  }, [isPlaying, project.musicMood]);

  // Main render loop (isolated from React re-renders via refs)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const deltaSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      const proj = projectRef.current;
      const idx = activeIdxRef.current;
      const scene = proj.scenes[idx] ?? proj.scenes[0];

      if (canvas && scene) {
        const w = proj.videoFormat === "shorts_9_16" ? 720 : 1280;
        const h = proj.videoFormat === "shorts_9_16" ? 1280 : 720;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const ctx = canvas.getContext("2d");

        if (isPlayingRef.current) {
          sceneElapsedRef.current += deltaSec;
          if (sceneElapsedRef.current >= scene.durationSec) {
            sceneElapsedRef.current = 0;
            if (idx + 1 < proj.scenes.length) {
              onSelectScene(idx + 1);
            } else if (isExportingRef.current) {
              onExportCompleteAutoStop();
            } else {
              onSelectScene(0);
            }
          }
        } else {
          // Subtle idle animation even when paused
          sceneElapsedRef.current += deltaSec * 0.4;
        }

        if (ctx) {
          if (proj.renderMode === "3d_cartoon") {
            if (!engine3dRef.current) {
              engine3dRef.current = new Cartoon3DEngine(w, h);
            }
            engine3dRef.current.renderToTargetCanvas(
              ctx,
              w,
              h,
              scene,
              sceneElapsedRef.current,
              deltaSec,
              proj.language,
              proj.videoFormat === "shorts_9_16",
            );
          } else {
            renderStickmanFrame(
              ctx,
              w,
              h,
              scene,
              sceneElapsedRef.current,
              proj.language,
              proj.videoFormat === "shorts_9_16",
              proj.artStyle,
            );
          }
        }
      }

      const isSwGl = engine3dRef.current?.isSoftwareGl && projectRef.current.renderMode === "3d_cartoon";
      if (isSwGl) {
        rafId = window.setTimeout(() => tick(performance.now()), 60);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
    };
  }, [canvasRef, onSelectScene, onExportCompleteAutoStop]);

  // Cleanup Three.js engine on unmount
  useEffect(() => {
    return () => {
      engine3dRef.current?.dispose();
      engine3dRef.current = null;
      audioEngine.stopMusic();
      audioEngine.stopSpeech();
    };
  }, []);

  const elapsedBeforeCurrent = project.scenes
    .slice(0, activeSceneIndex)
    .reduce((acc, s) => acc + s.durationSec, 0);

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Unobstructed Stage Frame */}
      <div className="relative flex items-center justify-center w-full bg-[#07090D] border border-slate-800 rounded-xl p-3 sm:p-4 overflow-hidden min-h-[340px] lg:min-h-[440px]">
        <div
          className={`relative bg-black rounded-lg overflow-hidden shadow-2xl border border-slate-800 ${
            isShorts ? "h-[420px] sm:h-[470px] aspect-[9/16]" : "w-full max-w-[780px] aspect-video"
          }`}
        >
          <canvas
            ref={canvasRef}
            width={canvasW}
            height={canvasH}
            className="w-full h-full block object-contain"
          />

          {isExporting && (
            <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-md flex items-center gap-2 shadow-lg">
              <span>REC</span>
              <span className="font-mono">{formatSec(exportElapsedSec)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Transport Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#131822] border border-slate-800 rounded-xl">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRestart}
            disabled={isExporting}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            title="Restart"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectScene(Math.max(0, activeSceneIndex - 1))}
            disabled={isExporting || activeSceneIndex === 0}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            title="Previous Scene"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={isExporting}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onSelectScene(Math.min(project.scenes.length - 1, activeSceneIndex + 1))
            }
            disabled={isExporting || activeSceneIndex >= project.scenes.length - 1}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors disabled:opacity-40 cursor-pointer"
            title="Next Scene"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
          <span>
            Scene {activeSceneIndex + 1}/{project.scenes.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-200">
            {formatSec(isExporting ? exportElapsedSec : elapsedBeforeCurrent)} /{" "}
            {formatSec(totalDurationSec)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{isShorts ? "1080×1920 Shorts" : "1280×720 HD"}</span>
        </div>
      </div>
    </div>
  );
}
