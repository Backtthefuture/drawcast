import { create } from "zustand";
import type { RecordingState } from "@/types";

interface RecordingStore {
  state: RecordingState;
  recordedChunks: Blob[];
  finalBlob: Blob | null;
  mediaRecorder: MediaRecorder | null;

  // Streams
  canvasStream: MediaStream | null;
  webcamStream: MediaStream | null;
  microphoneStream: MediaStream | null;

  // Actions
  setMediaRecorder: (recorder: MediaRecorder | null) => void;
  setCanvasStream: (stream: MediaStream | null) => void;
  setWebcamStream: (stream: MediaStream | null) => void;
  setMicrophoneStream: (stream: MediaStream | null) => void;
  addChunk: (chunk: Blob) => void;
  startRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  setFinalBlob: (blob: Blob | null) => void;
  updateDuration: (duration: number) => void;
  clearRecording: () => void;
}

const initialState: RecordingState = {
  isRecording: false,
  isPaused: false,
  startTime: null,
  pausedAt: null,
  totalPausedMs: 0,
  duration: 0,
};

export const useRecordingStore = create<RecordingStore>()((set, get) => ({
  state: initialState,
  recordedChunks: [],
  finalBlob: null,
  mediaRecorder: null,
  canvasStream: null,
  webcamStream: null,
  microphoneStream: null,

  setMediaRecorder: (recorder) => set({ mediaRecorder: recorder }),
  setCanvasStream: (stream) => set({ canvasStream: stream }),
  setWebcamStream: (stream) => set({ webcamStream: stream }),
  setMicrophoneStream: (stream) => set({ microphoneStream: stream }),

  addChunk: (chunk) =>
    set((s) => ({ recordedChunks: [...s.recordedChunks, chunk] })),

  startRecording: () =>
    set({
      state: {
        isRecording: true,
        isPaused: false,
        startTime: Date.now(),
        pausedAt: null,
        totalPausedMs: 0,
        duration: 0,
      },
      recordedChunks: [],
      finalBlob: null,
    }),

  pauseRecording: () =>
    set((s) => ({
      state: { ...s.state, isPaused: true, pausedAt: Date.now() },
    })),

  resumeRecording: () =>
    set((s) => {
      const pausedMs = s.state.pausedAt
        ? Date.now() - s.state.pausedAt
        : 0;
      return {
        state: {
          ...s.state,
          isPaused: false,
          pausedAt: null,
          totalPausedMs: s.state.totalPausedMs + pausedMs,
        },
      };
    }),

  stopRecording: () => {
    const state = get();
    // Stop all tracks
    state.canvasStream?.getTracks().forEach((t) => t.stop());
    // Don't stop webcam/mic here - user might want to continue using them
    set({
      state: { ...state.state, isRecording: false, isPaused: false },
    });
  },

  setFinalBlob: (blob) => set({ finalBlob: blob }),

  updateDuration: (duration) =>
    set((s) => ({
      state: { ...s.state, duration },
    })),

  clearRecording: () =>
    set({
      state: initialState,
      recordedChunks: [],
      finalBlob: null,
      mediaRecorder: null,
      canvasStream: null,
    }),
}));
