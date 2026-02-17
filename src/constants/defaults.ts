import type { AppSettings } from "@/types";
import { DEFAULT_ASPECT_RATIO } from "./aspect-ratios";

export const DEFAULT_SETTINGS: AppSettings = {
  aspectRatio: DEFAULT_ASPECT_RATIO,
  canvasPadding: 40,
  canvasRoundness: 12,
  canvasShadow: true,
  background: {
    type: "gradient",
    color: "#1e1e2e",
    gradient: {
      type: "linear",
      colors: ["#667eea", "#764ba2"],
      angle: 135,
    },
    image: "",
    blur: 0,
  },
  webcam: {
    enabled: false,
    shape: "circle",
    size: 20,
    position: { x: 85, y: 75 },
    borderColor: "#ffffff",
    borderWidth: 3,
  },
  teleprompter: {
    enabled: false,
    fontSize: 24,
    speed: 2,
    opacity: 0.85,
    position: "bottom",
    script: "",
  },
  cursor: {
    enabled: true,
    highlightColor: "#fbbf24",
    highlightSize: 24,
    rippleEnabled: true,
    rippleColor: "#3b82f6",
  },
  ai: {
    provider: "openai",
    apiKey: "",
    model: "gpt-4o",
    baseUrl: "",
  },
  recording: {
    includeWebcam: false,
    includeMicrophone: true,
    cursorEffects: true,
    videoFormat: "mp4",
    quality: "high",
    fps: 30,
  },
};
