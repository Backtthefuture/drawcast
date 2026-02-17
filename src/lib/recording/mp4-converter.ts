import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let ffmpeg: FFmpeg | null = null;

async function getFFmpeg(
  onProgress?: (progress: number) => void
): Promise<FFmpeg> {
  if (ffmpeg && ffmpeg.loaded) return ffmpeg;

  ffmpeg = new FFmpeg();

  ffmpeg.on("progress", ({ progress }) => {
    onProgress?.(Math.round(progress * 100));
  });

  // Load FFmpeg WASM from CDN
  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });

  return ffmpeg;
}

export interface ConversionProgress {
  stage: "loading" | "converting" | "done" | "error";
  percent: number;
  message: string;
}

/**
 * Convert a WebM blob to MP4 using FFmpeg WASM.
 * Runs entirely in the browser - no server needed.
 */
export async function convertWebmToMp4(
  webmBlob: Blob,
  onProgress?: (progress: ConversionProgress) => void
): Promise<Blob> {
  try {
    onProgress?.({
      stage: "loading",
      percent: 0,
      message: "Loading video encoder...",
    });

    const ff = await getFFmpeg((percent) => {
      onProgress?.({
        stage: "converting",
        percent,
        message: `Converting to MP4... ${percent}%`,
      });
    });

    onProgress?.({
      stage: "converting",
      percent: 0,
      message: "Starting conversion...",
    });

    // Write input file
    await ff.writeFile("input.webm", await fetchFile(webmBlob));

    // Convert WebM to MP4 with H.264 (re-encode for maximum compatibility)
    await ff.exec([
      "-i",
      "input.webm",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "23",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-movflags",
      "+faststart",
      "output.mp4",
    ]);

    // Read output
    const data = await ff.readFile("output.mp4");

    // Clean up
    await ff.deleteFile("input.webm");
    await ff.deleteFile("output.mp4");

    // readFile returns FileData (Uint8Array | string).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mp4Blob = new Blob([data as any], { type: "video/mp4" });

    onProgress?.({
      stage: "done",
      percent: 100,
      message: "Conversion complete!",
    });

    return mp4Blob;
  } catch (error) {
    onProgress?.({
      stage: "error",
      percent: 0,
      message: `Conversion failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    });
    throw error;
  }
}
