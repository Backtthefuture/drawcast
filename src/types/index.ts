// ============ Slide Types ============

export interface Slide {
  id: string;
  title: string;
  elements: readonly any[];
  appState: Record<string, any>;
  files: Record<string, any>;
  thumbnail: string | null;
  createdAt: number;
  updatedAt: number;
  aiGenerated: boolean;
  script: string;
}

// ============ Recording Types ============

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  startTime: number | null;
  pausedAt: number | null;
  totalPausedMs: number;
  duration: number;
}

export type VideoFormat = "webm" | "mp4";
export type VideoQuality = "low" | "medium" | "high";
export type VideoFps = 30 | 60;

export interface RecordingSettings {
  includeWebcam: boolean;
  includeMicrophone: boolean;
  cursorEffects: boolean;
  videoFormat: VideoFormat;
  quality: VideoQuality;
  fps: VideoFps;
}

// ============ Settings Types ============

export interface AspectRatio {
  width: number;
  height: number;
  label: string;
}

export type BackgroundType = "color" | "gradient" | "image";
export type GradientType = "linear" | "radial";

export interface GradientSettings {
  type: GradientType;
  colors: string[];
  angle: number;
}

export interface BackgroundSettings {
  type: BackgroundType;
  color: string;
  gradient: GradientSettings;
  image: string;
  blur: number;
}

export type WebcamShape = "circle" | "rectangle";

export interface WebcamPosition {
  x: number;
  y: number;
}

export interface WebcamSettings {
  enabled: boolean;
  shape: WebcamShape;
  size: number;
  position: WebcamPosition;
  borderColor: string;
  borderWidth: number;
}

export type TeleprompterPosition = "top" | "bottom";

export interface TeleprompterSettings {
  enabled: boolean;
  fontSize: number;
  speed: number;
  opacity: number;
  position: TeleprompterPosition;
  script: string;
}

export interface CursorSettings {
  enabled: boolean;
  highlightColor: string;
  highlightSize: number;
  rippleEnabled: boolean;
  rippleColor: string;
}

export type AIProvider = "openai" | "anthropic" | "volcengine";

export interface AISettings {
  provider: AIProvider;
  apiKey: string;
  model: string;
  baseUrl?: string; // Custom API base URL (e.g. for Volcengine ARK)
}

export interface AppSettings {
  aspectRatio: AspectRatio;
  canvasPadding: number;
  canvasRoundness: number;
  canvasShadow: boolean;
  background: BackgroundSettings;
  webcam: WebcamSettings;
  teleprompter: TeleprompterSettings;
  cursor: CursorSettings;
  ai: AISettings;
  recording: RecordingSettings;
}

// ============ AI Types ============

export type AITemplateId =
  | "flowchart"
  | "architecture"
  | "mind-map"
  | "timeline"
  | "comparison"
  | "tech-tutorial"
  | "product-demo"
  | "knowledge-sharing"
  | "business-plan"
  | "general";

export interface AITemplate {
  id: AITemplateId;
  name: string;
  description: string;
  systemPrompt: string;
}

export interface AIGenerationRequest {
  script: string;
  templateId: AITemplateId;
  customPrompt?: string;
  slideCount?: number;
}

export interface AIGenerationResult {
  slides: {
    title: string;
    elements: object[];
    script: string;
  }[];
}
