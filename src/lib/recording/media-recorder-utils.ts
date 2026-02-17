export function getSupportedMimeType(): string {
  const types = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "video/webm";
}

export function getVideoBitsPerSecond(
  quality: "low" | "medium" | "high"
): number {
  switch (quality) {
    case "low":
      return 1000000; // 1 Mbps
    case "medium":
      return 2500000; // 2.5 Mbps
    case "high":
      return 5000000; // 5 Mbps
    default:
      return 2500000;
  }
}

export function createMediaRecorder(
  stream: MediaStream,
  quality: "low" | "medium" | "high",
  onDataAvailable: (blob: Blob) => void,
  onStop: () => void
): MediaRecorder {
  const mimeType = getSupportedMimeType();
  const videoBitsPerSecond = getVideoBitsPerSecond(quality);

  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond,
  });

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      onDataAvailable(event.data);
    }
  };

  recorder.onstop = onStop;

  return recorder;
}

export function combineStreams(
  videoStream: MediaStream,
  audioStream?: MediaStream | null
): MediaStream {
  const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];

  if (audioStream) {
    tracks.push(...audioStream.getAudioTracks());
  }

  return new MediaStream(tracks);
}

export async function getWebcamStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    video: {
      width: { ideal: 640 },
      height: { ideal: 640 },
      facingMode: "user",
    },
    audio: false,
  });
}

export async function getMicrophoneStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
    video: false,
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}
