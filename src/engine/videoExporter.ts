import { audioEngine } from "./audioEngine";

export interface VideoExportHandle {
  stop: () => void;
}

export function startCanvasVideoExport(options: {
  canvas: HTMLCanvasElement;
  filename: string;
  includeAudio: boolean;
  onComplete: (blobUrl: string) => void;
  onError: (message: string) => void;
}): VideoExportHandle {
  const { canvas, filename, includeAudio, onComplete, onError } = options;

  try {
    const videoStream = canvas.captureStream(30);
    const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];

    if (includeAudio) {
      const audioStream = audioEngine.getExportAudioStream();
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }
    }

    const combinedStream = new MediaStream(tracks);
    const mimeCandidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    const mimeType =
      mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";

    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: 4_500_000,
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename.endsWith(".webm") ? filename : `${filename}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      onComplete(url);
    };

    recorder.onerror = () => {
      onError("Browser video recorder encountered an error.");
    };

    recorder.start(250);

    return {
      stop: () => {
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Could not initialize MediaRecorder.";
    onError(msg);
    return { stop: () => {} };
  }
}
