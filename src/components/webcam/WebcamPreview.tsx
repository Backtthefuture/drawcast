"use client";

import React, { useRef, useEffect, useCallback, useState } from "react";
import Draggable from "react-draggable";
import type { DraggableData, DraggableEvent } from "react-draggable";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";

interface WebcamPreviewProps {
  stream: MediaStream | null;
}

export default function WebcamPreview({ stream }: WebcamPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  const webcam = useSettingsStore((s) => s.settings.webcam);
  const updateWebcam = useSettingsStore((s) => s.updateWebcam);

  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const isActive = !!stream && webcam.enabled;

  // Attach stream to video element
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream]);

  // Track container size for position calculations
  useEffect(() => {
    const parent = parentRef.current;
    if (!parent) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(parent);
    setContainerSize({
      width: parent.clientWidth,
      height: parent.clientHeight,
    });

    return () => observer.disconnect();
  }, []);

  // Convert percentage position to pixel position
  const previewSize = Math.max(
    80,
    (webcam.size / 100) * Math.min(containerSize.width, containerSize.height)
  );
  const pixelX =
    (webcam.position.x / 100) * containerSize.width - previewSize / 2;
  const pixelY =
    (webcam.position.y / 100) * containerSize.height - previewSize / 2;

  // Handle drag end - save position as percentage
  const handleDragStop = useCallback(
    (_e: DraggableEvent, data: DraggableData) => {
      if (containerSize.width === 0 || containerSize.height === 0) return;

      const centerX =
        ((data.x + previewSize / 2) / containerSize.width) * 100;
      const centerY =
        ((data.y + previewSize / 2) / containerSize.height) * 100;

      updateWebcam({
        position: {
          x: Math.max(0, Math.min(100, centerX)),
          y: Math.max(0, Math.min(100, centerY)),
        },
      });
    },
    [containerSize, previewSize, updateWebcam]
  );

  const isCircle = webcam.shape === "circle";

  return (
    <div
      ref={parentRef}
      className="absolute inset-0 pointer-events-none z-40"
    >
      {isActive && containerSize.width > 0 && (
        <Draggable
          nodeRef={nodeRef as React.RefObject<HTMLElement>}
          position={{ x: pixelX, y: pixelY }}
          onStop={handleDragStop}
          bounds="parent"
        >
          <div
            ref={nodeRef}
            className="absolute cursor-grab active:cursor-grabbing select-none pointer-events-auto"
            style={{
              width: previewSize,
              height: previewSize,
            }}
          >
            <div
              className="w-full h-full overflow-hidden shadow-lg"
              style={{
                borderRadius: isCircle ? "50%" : "12px",
                border: `${webcam.borderWidth}px solid ${webcam.borderColor}`,
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
                style={{
                  transform: "scaleX(-1)",
                }}
              />
            </div>
          </div>
        </Draggable>
      )}
    </div>
  );
}
