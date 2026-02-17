"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { useSlideStore } from "@/lib/stores/useSlideStore";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  X,
  Minus,
  Plus,
} from "lucide-react";
import { useT } from "@/lib/i18n";

export default function TeleprompterOverlay() {
  const t = useT();
  const teleprompter = useSettingsStore((s) => s.settings.teleprompter);
  const updateTeleprompter = useSettingsStore((s) => s.updateTeleprompter);
  const currentSlideIndex = useSlideStore((s) => s.currentSlideIndex);
  const slides = useSlideStore((s) => s.slides);

  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  const currentSlide = slides[currentSlideIndex];
  const displayScript = currentSlide?.script || teleprompter.script;

  // Auto-scroll logic
  useEffect(() => {
    if (!isAutoScrolling || !scrollRef.current) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const scrollElement = scrollRef.current;
    const pixelsPerFrame = teleprompter.speed * 0.5;

    const scroll = () => {
      if (!scrollElement) return;
      scrollElement.scrollTop += pixelsPerFrame;

      // Stop at bottom
      if (
        scrollElement.scrollTop >=
        scrollElement.scrollHeight - scrollElement.clientHeight
      ) {
        setIsAutoScrolling(false);
        return;
      }

      animationRef.current = requestAnimationFrame(scroll);
    };

    animationRef.current = requestAnimationFrame(scroll);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isAutoScrolling, teleprompter.speed]);

  // Reset scroll when slide changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [currentSlideIndex]);

  if (!teleprompter.enabled || !displayScript) return null;

  const isBottom = teleprompter.position === "bottom";

  return (
    <div
      className={`absolute left-0 right-0 z-40 pointer-events-auto ${
        isBottom ? "bottom-10" : "top-10"
      }`}
      style={{
        opacity: teleprompter.opacity,
      }}
    >
      <div className="mx-auto max-w-3xl px-4">
        <div className="bg-black/70 backdrop-blur-sm rounded-lg border border-white/10 overflow-hidden">
          {/* Controls bar */}
          <div className="flex items-center gap-1 px-3 py-1.5 bg-black/50 border-b border-white/10">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsAutoScrolling(!isAutoScrolling)}
              className="text-white/80 hover:text-white hover:bg-white/10 h-6 w-6"
            >
              {isAutoScrolling ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() =>
                updateTeleprompter({
                  speed: Math.max(0.5, teleprompter.speed - 0.5),
                })
              }
              className="text-white/80 hover:text-white hover:bg-white/10 h-6 w-6"
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="text-white/60 text-[10px] min-w-[24px] text-center">
              {teleprompter.speed}x
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() =>
                updateTeleprompter({
                  speed: Math.min(10, teleprompter.speed + 0.5),
                })
              }
              className="text-white/80 hover:text-white hover:bg-white/10 h-6 w-6"
            >
              <Plus className="h-3 w-3" />
            </Button>

            <div className="flex-1" />

            <span className="text-white/40 text-[10px]">{t.teleprompter.title}</span>

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => updateTeleprompter({ enabled: false })}
              className="text-white/80 hover:text-white hover:bg-white/10 h-6 w-6"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>

          {/* Script text */}
          <div
            ref={scrollRef}
            className="max-h-40 overflow-y-auto px-4 py-3 scrollbar-thin scrollbar-thumb-white/20"
          >
            <p
              className="text-white leading-relaxed whitespace-pre-wrap"
              style={{ fontSize: `${teleprompter.fontSize}px` }}
            >
              {displayScript}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
