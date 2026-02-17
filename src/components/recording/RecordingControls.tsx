"use client";

import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { useRecordingStore } from "@/lib/stores/useRecordingStore";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import {
  createMediaRecorder,
  combineStreams,
  getMicrophoneStream,
  downloadBlob,
  formatDuration,
} from "@/lib/recording/media-recorder-utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Circle,
  Square,
  Pause,
  Play,
  Download,
  X,
  Eye,
  Loader2,
  FileVideo,
} from "lucide-react";
import { useT } from "@/lib/i18n";

interface RecordingControlsProps {
  compositorRef: React.MutableRefObject<any>;
}

export default function RecordingControls({
  compositorRef,
}: RecordingControlsProps) {
  const recordingState = useRecordingStore((s) => s.state);
  const addChunk = useRecordingStore((s) => s.addChunk);
  const startRecordingState = useRecordingStore((s) => s.startRecording);
  const pauseRecordingState = useRecordingStore((s) => s.pauseRecording);
  const resumeRecordingState = useRecordingStore((s) => s.resumeRecording);
  const stopRecordingState = useRecordingStore((s) => s.stopRecording);
  const setMediaRecorder = useRecordingStore((s) => s.setMediaRecorder);
  const setMicrophoneStream = useRecordingStore((s) => s.setMicrophoneStream);
  const setFinalBlob = useRecordingStore((s) => s.setFinalBlob);
  const updateDuration = useRecordingStore((s) => s.updateDuration);
  const finalBlob = useRecordingStore((s) => s.finalBlob);
  const mediaRecorder = useRecordingStore((s) => s.mediaRecorder);
  const clearRecording = useRecordingStore((s) => s.clearRecording);

  const t = useT();
  const settings = useSettingsStore((s) => s.settings);
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [converting, setConverting] = useState(false);
  const [convertProgress, setConvertProgress] = useState("");
  const [discardConfirm, setDiscardConfirm] = useState(false);

  // Create a URL for the video preview
  const previewUrl = useMemo(() => {
    if (finalBlob) return URL.createObjectURL(finalBlob);
    return null;
  }, [finalBlob]);

  // Revoke preview URL on cleanup
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Duration timer (accounts for paused time)
  useEffect(() => {
    if (recordingState.isRecording && !recordingState.isPaused) {
      durationIntervalRef.current = setInterval(() => {
        if (recordingState.startTime) {
          const elapsed = Date.now() - recordingState.startTime - recordingState.totalPausedMs;
          updateDuration(elapsed);
        }
      }, 100);
    } else {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    }
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, [recordingState.isRecording, recordingState.isPaused, recordingState.startTime, recordingState.totalPausedMs, updateDuration]);

  const handleStart = useCallback(async () => {
    try {
      const compositor = compositorRef.current;
      if (!compositor) {
        console.error("Compositor not ready");
        return;
      }

      // Get canvas stream
      const canvasStream = compositor.getStream(settings.recording.fps);

      // Get microphone stream if enabled
      let micStream: MediaStream | null = null;
      if (settings.recording.includeMicrophone) {
        try {
          micStream = await getMicrophoneStream();
          setMicrophoneStream(micStream);
        } catch (e) {
          console.warn("Microphone not available:", e);
        }
      }

      // Combine streams
      const combinedStream = combineStreams(canvasStream, micStream);

      // Create recorder
      const chunks: Blob[] = [];
      const recorder = createMediaRecorder(
        combinedStream,
        settings.recording.quality,
        (blob) => {
          chunks.push(blob);
          addChunk(blob);
        },
        () => {
          // On stop - create final blob (always WebM from MediaRecorder)
          const allChunks = [...chunks];
          if (allChunks.length > 0) {
            const blob = new Blob(allChunks, { type: "video/webm" });
            setFinalBlob(blob);
          }
        }
      );

      setMediaRecorder(recorder);
      recorder.start(1000); // Collect data every second
      startRecordingState();
    } catch (e) {
      console.error("Failed to start recording:", e);
    }
  }, [compositorRef, settings.recording, addChunk, setMediaRecorder, setMicrophoneStream, setFinalBlob, startRecordingState]);

  const handleStop = useCallback(() => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
    stopRecordingState();
  }, [mediaRecorder, stopRecordingState]);

  const handlePause = useCallback(() => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.pause();
      pauseRecordingState();
    }
  }, [mediaRecorder, pauseRecordingState]);

  const handleResume = useCallback(() => {
    if (mediaRecorder && mediaRecorder.state === "paused") {
      mediaRecorder.resume();
      resumeRecordingState();
    }
  }, [mediaRecorder, resumeRecordingState]);

  const handleDownload = useCallback(async () => {
    if (!finalBlob) return;

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const format = settings.recording.videoFormat;

    if (format === "mp4") {
      // Convert WebM to MP4 using FFmpeg WASM
      setConverting(true);
      setConvertProgress("Loading video encoder...");
      try {
        const { convertWebmToMp4 } = await import(
          "@/lib/recording/mp4-converter"
        );
        const mp4Blob = await convertWebmToMp4(finalBlob, (progress) => {
          setConvertProgress(progress.message);
        });
        downloadBlob(mp4Blob, `drawcast-${timestamp}.mp4`);
      } catch (e) {
        console.error("MP4 conversion failed, falling back to WebM:", e);
        // Fallback to WebM download
        downloadBlob(finalBlob, `drawcast-${timestamp}.webm`);
      } finally {
        setConverting(false);
        setConvertProgress("");
      }
    } else {
      // Direct WebM download
      downloadBlob(finalBlob, `drawcast-${timestamp}.webm`);
    }
  }, [finalBlob, settings.recording.videoFormat]);

  const handleDiscard = useCallback(() => {
    clearRecording();
    setDiscardConfirm(false);
  }, [clearRecording]);

  // Not recording - show start button
  if (!recordingState.isRecording && !finalBlob) {
    return (
      <Button
        onClick={handleStart}
        className="bg-red-500 hover:bg-red-600 text-white gap-2"
        size="sm"
      >
        <Circle className="h-3 w-3 fill-current" />
        {t.recording.record}
      </Button>
    );
  }

  // Recording in progress
  if (recordingState.isRecording) {
    return (
      <div className="flex items-center gap-2">
        {/* Timer */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-red-50 border border-red-200">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm font-mono text-red-700">
            {formatDuration(recordingState.duration)}
          </span>
        </div>

        {/* Pause/Resume */}
        {recordingState.isPaused ? (
          <Button
            onClick={handleResume}
            variant="outline"
            size="icon-sm"
            title={t.recording.resume}
          >
            <Play className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button
            onClick={handlePause}
            variant="outline"
            size="icon-sm"
            title={t.recording.pause}
          >
            <Pause className="h-3.5 w-3.5" />
          </Button>
        )}

        {/* Stop */}
        <Button
          onClick={handleStop}
          className="bg-red-500 hover:bg-red-600 text-white"
          size="icon-sm"
          title={t.recording.stopRecording}
        >
          <Square className="h-3.5 w-3.5 fill-current" />
        </Button>
      </div>
    );
  }

  // Recording finished - show preview, download, discard
  if (finalBlob) {
    return (
      <>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">
            {formatDuration(recordingState.duration)}
          </span>

          {/* Format badge */}
          <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded uppercase font-medium">
            {settings.recording.videoFormat}
          </span>

          <Button
            onClick={() => setPreviewOpen(true)}
            variant="outline"
            size="sm"
            className="gap-1.5"
            title={t.recording.previewRecording}
            disabled={converting}
          >
            <Eye className="h-3.5 w-3.5" />
            {t.common.preview}
          </Button>
          <Button
            onClick={handleDownload}
            className="bg-green-500 hover:bg-green-600 text-white gap-2"
            size="sm"
            disabled={converting}
          >
            {converting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {converting ? t.recording.converting : t.recording.downloadFormat.replace("{format}", settings.recording.videoFormat)}
          </Button>
          {discardConfirm ? (
            <div className="flex items-center gap-1.5 ml-1">
              <span className="text-xs text-red-600 font-medium whitespace-nowrap">
                {t.recording.discardConfirmTitle}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDiscardConfirm(false)}
                className="text-xs h-7 px-2"
              >
                {t.common.cancel}
              </Button>
              <Button
                size="sm"
                onClick={handleDiscard}
                className="text-xs h-7 px-2 bg-red-500 hover:bg-red-600 text-white"
              >
                {t.common.confirm}
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => setDiscardConfirm(true)}
              variant="outline"
              size="icon-sm"
              title={t.common.discard}
              disabled={converting}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {/* Conversion progress overlay */}
        {converting && convertProgress && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 bg-white shadow-lg rounded-lg border border-gray-200">
            <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
            <div>
              <p className="text-sm font-medium text-gray-700">{t.recording.convertingToMp4}</p>
              <p className="text-xs text-gray-500">{convertProgress}</p>
            </div>
          </div>
        )}

        {/* Video Preview Dialog */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileVideo className="h-5 w-5" />
                {t.recording.recordingPreview}
              </DialogTitle>
            </DialogHeader>
            {previewUrl && (
              <video
                src={previewUrl}
                controls
                autoPlay
                className="w-full rounded-md"
                style={{ maxHeight: "70vh" }}
              />
            )}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-gray-400">
                {t.recording.outputFormat.replace("{format}", settings.recording.videoFormat.toUpperCase())}
                {settings.recording.videoFormat === "mp4"
                  ? t.recording.convertsOnDownload
                  : ""}
              </span>
              <Button
                onClick={handleDownload}
                className="bg-green-500 hover:bg-green-600 text-white gap-2"
                size="sm"
                disabled={converting}
              >
                {converting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                {converting ? t.recording.converting : t.recording.downloadFormat.replace("{format}", settings.recording.videoFormat)}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return null;
}
