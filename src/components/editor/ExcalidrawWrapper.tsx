"use client";

import React, {
  useEffect,
  useRef,
  useCallback,
  useState,
} from "react";
import dynamic from "next/dynamic";
import { useSlideStore } from "@/lib/stores/useSlideStore";
import "@excalidraw/excalidraw/index.css";

const ExcalidrawComponent = dynamic(
  async () => {
    const mod = await import("@excalidraw/excalidraw");
    return { default: mod.Excalidraw };
  },
  { ssr: false }
);

export interface ExcalidrawWrapperHandle {
  getAPI: () => any | null;
  exportToCanvas: () => Promise<HTMLCanvasElement | null>;
}

interface ExcalidrawWrapperProps {
  className?: string;
  exportWidth?: number;
  exportHeight?: number;
  onCursorMove?: (x: number, y: number) => void;
  onCursorClick?: (x: number, y: number) => void;
  onReady?: (handle: ExcalidrawWrapperHandle) => void;
}

export default function ExcalidrawWrapper({
  className,
  exportWidth = 1920,
  exportHeight = 1080,
  onCursorMove,
  onCursorClick,
  onReady,
}: ExcalidrawWrapperProps) {
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const thumbnailTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLoadingSlide = useRef(false);
  const prevSlideIndex = useRef<number>(-1);

  const slides = useSlideStore((s) => s.slides);
  const currentSlideIndex = useSlideStore((s) => s.currentSlideIndex);
  const updateCurrentSlideContent = useSlideStore(
    (s) => s.updateCurrentSlideContent
  );

  // Store latest export dimensions in a ref so the handle closure always uses current values
  const exportDimsRef = useRef({ width: exportWidth, height: exportHeight });
  useEffect(() => {
    exportDimsRef.current = { width: exportWidth, height: exportHeight };
  }, [exportWidth, exportHeight]);

  // Notify parent when API is ready
  useEffect(() => {
    if (!excalidrawAPI || !onReady) return;

    const handle: ExcalidrawWrapperHandle = {
      getAPI: () => excalidrawAPI,
      exportToCanvas: async () => {
        if (!excalidrawAPI) return null;
        try {
          const { exportToCanvas } = await import("@excalidraw/excalidraw");
          const elements = excalidrawAPI.getSceneElements();
          const appState = excalidrawAPI.getAppState();
          const files = excalidrawAPI.getFiles();
          const dims = exportDimsRef.current;
          return await exportToCanvas({
            elements,
            appState: {
              ...appState,
              exportWithDarkMode: false,
            },
            files,
            getDimensions: () => ({ width: dims.width, height: dims.height, scale: 1 }),
          });
        } catch {
          return null;
        }
      },
    };

    onReady(handle);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [excalidrawAPI]);

  // Load slide when index changes
  useEffect(() => {
    if (!excalidrawAPI) return;
    if (prevSlideIndex.current === currentSlideIndex) return;

    // Save current slide first (if coming from another slide)
    if (prevSlideIndex.current >= 0 && prevSlideIndex.current !== currentSlideIndex) {
      const elements = excalidrawAPI.getSceneElements();
      const appState = excalidrawAPI.getAppState();
      const files = excalidrawAPI.getFiles();
      const prevSlide = slides[prevSlideIndex.current];
      if (prevSlide) {
        useSlideStore.getState().updateSlide(prevSlide.id, {
          elements,
          appState: {
            viewBackgroundColor: appState.viewBackgroundColor,
          },
          files,
        });

        // Generate thumbnail for the slide we're leaving
        import("@excalidraw/excalidraw").then((mod) => {
          if (elements.length === 0) return;
          mod.exportToCanvas({
            elements,
            appState: { ...appState, exportWithDarkMode: false },
            files,
            getDimensions: () => ({ width: 320, height: 180, scale: 1 }),
          }).then((canvas: HTMLCanvasElement) => {
            try {
              const thumbnail = canvas.toDataURL("image/png", 0.6);
              useSlideStore.getState().updateSlide(prevSlide.id, { thumbnail });
            } catch { /* ignore */ }
          }).catch(() => {});
        });
      }
    }

    prevSlideIndex.current = currentSlideIndex;
    const slide = slides[currentSlideIndex];
    if (!slide) return;

    isLoadingSlide.current = true;

    // Use dynamic import to get CaptureUpdateAction
    import("@excalidraw/excalidraw").then((mod) => {
      excalidrawAPI.updateScene({
        elements: slide.elements || [],
        appState: {
          ...slide.appState,
          viewBackgroundColor:
            slide.appState?.viewBackgroundColor || "#ffffff",
        },
        captureUpdate: mod.CaptureUpdateAction?.NEVER,
      });

      // Clear history for the new slide
      excalidrawAPI.history?.clear();

      setTimeout(() => {
        isLoadingSlide.current = false;
      }, 100);
    });
  }, [excalidrawAPI, currentSlideIndex, slides]);

  // Debounced auto-save
  const handleChange = useCallback(
    (elements: readonly any[], appState: any, files: any) => {
      if (isLoadingSlide.current) return;

      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(() => {
        updateCurrentSlideContent(
          elements,
          { viewBackgroundColor: appState.viewBackgroundColor },
          files || {}
        );
      }, 500);

      // Generate thumbnail with longer debounce
      if (thumbnailTimeoutRef.current) {
        clearTimeout(thumbnailTimeoutRef.current);
      }
      thumbnailTimeoutRef.current = setTimeout(() => {
        const slide = useSlideStore.getState().slides[useSlideStore.getState().currentSlideIndex];
        if (!slide || elements.length === 0) return;
        import("@excalidraw/excalidraw").then((mod) => {
          mod.exportToCanvas({
            elements: elements as any,
            appState: { ...appState, exportWithDarkMode: false },
            files: files || {},
            getDimensions: () => ({ width: 320, height: 180, scale: 1 }),
          }).then((canvas: HTMLCanvasElement) => {
            try {
              const thumbnail = canvas.toDataURL("image/png", 0.6);
              useSlideStore.getState().updateSlide(slide.id, { thumbnail });
            } catch { /* ignore */ }
          }).catch(() => {});
        });
      }, 2000);
    },
    [updateCurrentSlideContent]
  );

  const handlePointerUpdate = useCallback(
    (payload: any) => {
      if (onCursorMove && payload?.pointer) {
        onCursorMove(payload.pointer.x, payload.pointer.y);
      }
    },
    [onCursorMove]
  );

  const handlePointerDown = useCallback(
    (_activeTool: any, pointerDownState: any) => {
      if (onCursorClick && pointerDownState?.origin) {
        onCursorClick(
          pointerDownState.origin.x,
          pointerDownState.origin.y
        );
      }
    },
    [onCursorClick]
  );

  return (
    <div className={className} style={{ width: "100%", height: "100%" }}>
      <ExcalidrawComponent
        excalidrawAPI={(api: any) => setExcalidrawAPI(api)}
        onChange={handleChange}
        onPointerUpdate={handlePointerUpdate}
        onPointerDown={handlePointerDown}
        theme="light"
        UIOptions={{
          canvasActions: {
            loadScene: false,
            export: false,
            saveToActiveFile: false,
          },
        }}
        initialData={{
          elements: slides[currentSlideIndex]?.elements || [],
          appState: {
            viewBackgroundColor:
              slides[currentSlideIndex]?.appState?.viewBackgroundColor ||
              "#ffffff",
          },
        }}
      />
    </div>
  );
}
