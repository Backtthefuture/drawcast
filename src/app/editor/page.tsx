"use client";

import React, { useRef, useState, useCallback, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { useSlideStore } from "@/lib/stores/useSlideStore";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { useRecordingStore } from "@/lib/stores/useRecordingStore";
import { CanvasCompositor } from "@/lib/recording/canvas-compositor";
import { getCanvasDimensions } from "@/constants/aspect-ratios";
import { getWebcamStream } from "@/lib/recording/media-recorder-utils";
import SlidePanel from "@/components/slides/SlidePanel";
import RecordingControls from "@/components/recording/RecordingControls";
import TeleprompterOverlay from "@/components/teleprompter/TeleprompterOverlay";
import AIGenerateDialog from "@/components/ai/AIGenerateDialog";
import SettingsDialog from "@/components/settings/SettingsDialog";
import WebcamPreview from "@/components/webcam/WebcamPreview";
import { Button } from "@/components/ui/button";
import {
  Settings,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ScrollText,
  Camera,
  CameraOff,
  Mic,
  MicOff,
  MonitorPlay,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react";

import { useT } from "@/lib/i18n";
import type { ExcalidrawWrapperHandle } from "@/components/editor/ExcalidrawWrapper";

const ExcalidrawWrapper = dynamic(
  () => import("@/components/editor/ExcalidrawWrapper"),
  { ssr: false }
);

export default function EditorPage() {
  const t = useT();
  const excalidrawHandleRef = useRef<ExcalidrawWrapperHandle | null>(null);
  const compositorRef = useRef<CanvasCompositor | null>(null);
  const webcamVideoRef = useRef<HTMLVideoElement | null>(null);
  const exportIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const [aiDialogOpen, setAIDialogOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [slidePanelOpen, setSlidePanelOpen] = useState(true);
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamStream, setWebcamStreamLocal] = useState<MediaStream | null>(null);
  const [micActive, setMicActive] = useState(true);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const slides = useSlideStore((s) => s.slides);
  const currentSlideIndex = useSlideStore((s) => s.currentSlideIndex);
  const goToNextSlide = useSlideStore((s) => s.goToNextSlide);
  const goToPrevSlide = useSlideStore((s) => s.goToPrevSlide);

  const settings = useSettingsStore((s) => s.settings);
  const updateTeleprompter = useSettingsStore((s) => s.updateTeleprompter);
  const updateWebcam = useSettingsStore((s) => s.updateWebcam);
  const updateRecording = useSettingsStore((s) => s.updateRecording);

  const isRecording = useRecordingStore((s) => s.state.isRecording);
  const setWebcamStream = useRecordingStore((s) => s.setWebcamStream);

  // Calculate canvas dimensions from aspect ratio
  const canvasDims = useMemo(
    () => getCanvasDimensions(settings.aspectRatio),
    [settings.aspectRatio]
  );

  // Calculate display dimensions to fit the aspect ratio in the container
  const displayDims = useMemo(() => {
    if (containerSize.width === 0 || containerSize.height === 0) {
      return { width: 0, height: 0 };
    }

    const canvasAspect = settings.aspectRatio.width / settings.aspectRatio.height;
    const containerAspect = containerSize.width / containerSize.height;
    const padding = 16; // px padding inside the container

    const availW = containerSize.width - padding * 2;
    const availH = containerSize.height - padding * 2;

    let displayWidth: number;
    let displayHeight: number;

    if (canvasAspect > containerAspect) {
      // Canvas is wider than container -> fit to width
      displayWidth = availW;
      displayHeight = availW / canvasAspect;
    } else {
      // Canvas is taller than container -> fit to height
      displayHeight = availH;
      displayWidth = availH * canvasAspect;
    }

    return {
      width: Math.round(displayWidth),
      height: Math.round(displayHeight),
    };
  }, [containerSize, settings.aspectRatio]);

  // Track container size with ResizeObserver
  useEffect(() => {
    const el = canvasContainerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(el);
    setContainerSize({ width: el.clientWidth, height: el.clientHeight });

    return () => observer.disconnect();
  }, []);

  // Callback when ExcalidrawWrapper is ready
  const handleExcalidrawReady = useCallback((handle: ExcalidrawWrapperHandle) => {
    excalidrawHandleRef.current = handle;
  }, []);

  // Initialize compositor
  useEffect(() => {
    const { width, height } = getCanvasDimensions(settings.aspectRatio);
    compositorRef.current = new CanvasCompositor(
      width,
      height,
      settings.background,
      settings.cursor,
      settings.webcam,
      settings.canvasPadding,
      settings.canvasRoundness,
      settings.canvasShadow
    );

    return () => {
      compositorRef.current?.destroy();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only create once

  // Resize compositor when aspect ratio changes
  useEffect(() => {
    if (compositorRef.current) {
      compositorRef.current.resize(canvasDims.width, canvasDims.height);
    }
  }, [canvasDims]);

  // Update compositor settings when they change
  useEffect(() => {
    if (compositorRef.current) {
      compositorRef.current.updateSettings(
        settings.background,
        settings.cursor,
        settings.webcam,
        settings.canvasPadding,
        settings.canvasRoundness,
        settings.canvasShadow
      );
    }
  }, [settings.background, settings.cursor, settings.webcam, settings.canvasPadding, settings.canvasRoundness, settings.canvasShadow]);

  // Start/stop compositor rendering when recording
  useEffect(() => {
    if (!compositorRef.current) return;

    if (isRecording) {
      // Start continuous export of excalidraw canvas to compositor
      const updateExcalidrawCanvas = async () => {
        if (excalidrawHandleRef.current) {
          const canvas = await excalidrawHandleRef.current.exportToCanvas();
          if (canvas) {
            compositorRef.current?.setExcalidrawCanvas(canvas);
          }
        }
      };

      compositorRef.current.start();
      updateExcalidrawCanvas();

      // Update excalidraw canvas periodically
      exportIntervalRef.current = setInterval(updateExcalidrawCanvas, 100);
    } else {
      compositorRef.current.stop();
      if (exportIntervalRef.current) {
        clearInterval(exportIntervalRef.current);
      }
    }

    return () => {
      if (exportIntervalRef.current) {
        clearInterval(exportIntervalRef.current);
      }
    };
  }, [isRecording]);

  // Handle cursor tracking
  const handleCursorMove = useCallback(
    (x: number, y: number) => {
      compositorRef.current?.updateCursor(x, y, true);
    },
    []
  );

  const handleCursorClick = useCallback(
    (x: number, y: number) => {
      compositorRef.current?.addRipple(x, y);
    },
    []
  );

  // Toggle webcam
  const toggleWebcam = useCallback(async () => {
    if (webcamActive) {
      // Disable
      setWebcamActive(false);
      updateWebcam({ enabled: false });
      if (webcamVideoRef.current?.srcObject) {
        const stream = webcamVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
        webcamVideoRef.current.srcObject = null;
      }
      compositorRef.current?.setWebcamVideo(null);
      setWebcamStream(null);
      setWebcamStreamLocal(null);
    } else {
      // Enable
      try {
        const stream = await getWebcamStream();
        setWebcamStream(stream);
        setWebcamStreamLocal(stream);
        updateWebcam({ enabled: true });

        // Create video element for the compositor
        if (!webcamVideoRef.current) {
          webcamVideoRef.current = document.createElement("video");
          webcamVideoRef.current.autoplay = true;
          webcamVideoRef.current.muted = true;
          webcamVideoRef.current.playsInline = true;
        }
        webcamVideoRef.current.srcObject = stream;
        await webcamVideoRef.current.play();

        compositorRef.current?.setWebcamVideo(webcamVideoRef.current);
        setWebcamActive(true);
      } catch (e) {
        console.error("Failed to get webcam:", e);
      }
    }
  }, [webcamActive, updateWebcam, setWebcamStream]);

  // Toggle mic
  const toggleMic = useCallback(() => {
    const next = !micActive;
    setMicActive(next);
    updateRecording({ includeMicrophone: next });
  }, [micActive, updateRecording]);

  // Toggle teleprompter
  const toggleTeleprompter = useCallback(() => {
    updateTeleprompter({ enabled: !settings.teleprompter.enabled });
  }, [settings.teleprompter.enabled, updateTeleprompter]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when typing in input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Don't capture when a dialog is open
      if (target.closest('[role="dialog"]')) {
        return;
      }

      if (e.key === "ArrowRight" && !e.ctrlKey && !e.metaKey) {
        // Only navigate slides with alt+arrow to avoid interfering with excalidraw
        if (e.altKey) {
          e.preventDefault();
          goToNextSlide();
        }
      }
      if (e.key === "ArrowLeft" && !e.ctrlKey && !e.metaKey) {
        if (e.altKey) {
          e.preventDefault();
          goToPrevSlide();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNextSlide, goToPrevSlide]);

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Toolbar */}
      <header className="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-white z-20">
        {/* Left section */}
        <div className="flex items-center gap-2">
          <a href="/" className="flex items-center gap-2 mr-2">
            <MonitorPlay className="h-5 w-5 text-blue-600" />
            <span className="font-semibold text-sm">{t.common.appName}</span>
          </a>

          <div className="h-5 w-px bg-gray-200" />

          {/* Slide navigation */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={goToPrevSlide}
              disabled={currentSlideIndex === 0}
              title={t.editor.previousSlide}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs text-gray-500 min-w-[48px] text-center">
              {currentSlideIndex + 1} / {slides.length}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={goToNextSlide}
              disabled={currentSlideIndex === slides.length - 1}
              title={t.editor.nextSlide}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Aspect ratio indicator */}
          <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
            {settings.aspectRatio.label}
          </span>
        </div>

        {/* Center - AI Generate */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAIDialogOpen(true)}
            className="gap-1.5 text-purple-600 border-purple-200 hover:bg-purple-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.editor.aiGenerate}
          </Button>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-1.5">
          {/* Media toggles */}
          <Button
            variant={webcamActive ? "default" : "ghost"}
            size="icon-sm"
            onClick={toggleWebcam}
            title={webcamActive ? t.editor.disableWebcam : t.editor.enableWebcam}
            className={webcamActive ? "bg-blue-500 text-white hover:bg-blue-600" : ""}
          >
            {webcamActive ? (
              <Camera className="h-3.5 w-3.5" />
            ) : (
              <CameraOff className="h-3.5 w-3.5" />
            )}
          </Button>

          <Button
            variant={micActive ? "default" : "ghost"}
            size="icon-sm"
            onClick={toggleMic}
            title={micActive ? t.editor.disableMic : t.editor.enableMic}
            className={micActive ? "bg-blue-500 text-white hover:bg-blue-600" : ""}
          >
            {micActive ? (
              <Mic className="h-3.5 w-3.5" />
            ) : (
              <MicOff className="h-3.5 w-3.5" />
            )}
          </Button>

          <Button
            variant={settings.teleprompter.enabled ? "default" : "ghost"}
            size="icon-sm"
            onClick={toggleTeleprompter}
            title={t.editor.toggleTeleprompter}
            className={
              settings.teleprompter.enabled
                ? "bg-blue-500 text-white hover:bg-blue-600"
                : ""
            }
          >
            <ScrollText className="h-3.5 w-3.5" />
          </Button>

          <div className="h-5 w-px bg-gray-200 mx-1" />

          {/* Settings */}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSettingsOpen(true)}
            title={t.common.settings}
          >
            <Settings className="h-4 w-4" />
          </Button>

          {/* Toggle slide panel */}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSlidePanelOpen(!slidePanelOpen)}
            title={t.editor.toggleSlidePanel}
          >
            {slidePanelOpen ? (
              <PanelRightClose className="h-4 w-4" />
            ) : (
              <PanelRightOpen className="h-4 w-4" />
            )}
          </Button>

          <div className="h-5 w-px bg-gray-200 mx-1" />

          {/* Recording controls */}
          <RecordingControls compositorRef={compositorRef} />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Canvas area with aspect ratio constraint */}
        <div
          ref={canvasContainerRef}
          className="flex-1 flex items-center justify-center bg-gray-100 relative"
        >
          {displayDims.width > 0 && displayDims.height > 0 && (
            <div
              className="relative bg-white shadow-md"
              style={{
                width: displayDims.width,
                height: displayDims.height,
                transition: "width 0.3s ease, height 0.3s ease",
              }}
            >
              <ExcalidrawWrapper
                className="w-full h-full"
                exportWidth={canvasDims.width}
                exportHeight={canvasDims.height}
                onCursorMove={handleCursorMove}
                onCursorClick={handleCursorClick}
                onReady={handleExcalidrawReady}
              />

              {/* Webcam Preview Overlay */}
              <WebcamPreview stream={webcamStream} />

              {/* Teleprompter Overlay */}
              <TeleprompterOverlay />
            </div>
          )}

          {/* Bottom slide navigation - floating pill */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full shadow-md border border-gray-200 z-30">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={goToPrevSlide}
              disabled={currentSlideIndex === 0}
              className="h-6 w-6 rounded-full"
            >
              <ChevronLeft className="h-3 w-3" />
            </Button>
            <span className="text-xs text-gray-500 px-2 min-w-[60px] text-center select-none">
              {currentSlideIndex + 1} / {slides.length}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={goToNextSlide}
              disabled={currentSlideIndex === slides.length - 1}
              className="h-6 w-6 rounded-full"
            >
              <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Right Panel - Slides */}
        {slidePanelOpen && (
          <div className="w-52 shrink-0">
            <SlidePanel />
          </div>
        )}
      </div>

      {/* Dialogs */}
      <AIGenerateDialog open={aiDialogOpen} onOpenChange={setAIDialogOpen} />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
