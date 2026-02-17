import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AppSettings,
  AspectRatio,
  BackgroundSettings,
  WebcamSettings,
  TeleprompterSettings,
  CursorSettings,
  AISettings,
  RecordingSettings,
} from "@/types";
import { DEFAULT_SETTINGS } from "@/constants/defaults";

interface SettingsStore {
  settings: AppSettings;

  updateAspectRatio: (ratio: AspectRatio) => void;
  updateCanvasPadding: (padding: number) => void;
  updateCanvasRoundness: (roundness: number) => void;
  updateCanvasShadow: (shadow: boolean) => void;
  updateBackground: (bg: Partial<BackgroundSettings>) => void;
  updateWebcam: (wc: Partial<WebcamSettings>) => void;
  updateTeleprompter: (tp: Partial<TeleprompterSettings>) => void;
  updateCursor: (cs: Partial<CursorSettings>) => void;
  updateAI: (ai: Partial<AISettings>) => void;
  updateRecording: (rec: Partial<RecordingSettings>) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,

      updateAspectRatio: (ratio) =>
        set((state) => ({
          settings: { ...state.settings, aspectRatio: ratio },
        })),

      updateCanvasPadding: (padding) =>
        set((state) => ({
          settings: { ...state.settings, canvasPadding: padding },
        })),

      updateCanvasRoundness: (roundness) =>
        set((state) => ({
          settings: { ...state.settings, canvasRoundness: roundness },
        })),

      updateCanvasShadow: (shadow) =>
        set((state) => ({
          settings: { ...state.settings, canvasShadow: shadow },
        })),

      updateBackground: (bg) =>
        set((state) => ({
          settings: {
            ...state.settings,
            background: { ...state.settings.background, ...bg },
          },
        })),

      updateWebcam: (wc) =>
        set((state) => ({
          settings: {
            ...state.settings,
            webcam: { ...state.settings.webcam, ...wc },
          },
        })),

      updateTeleprompter: (tp) =>
        set((state) => ({
          settings: {
            ...state.settings,
            teleprompter: { ...state.settings.teleprompter, ...tp },
          },
        })),

      updateCursor: (cs) =>
        set((state) => ({
          settings: {
            ...state.settings,
            cursor: { ...state.settings.cursor, ...cs },
          },
        })),

      updateAI: (ai) =>
        set((state) => ({
          settings: {
            ...state.settings,
            ai: { ...state.settings.ai, ...ai },
          },
        })),

      updateRecording: (rec) =>
        set((state) => ({
          settings: {
            ...state.settings,
            recording: { ...state.settings.recording, ...rec },
          },
        })),

      resetToDefaults: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: "drawcast-settings",
    }
  )
);
