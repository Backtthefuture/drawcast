"use client";

import React from "react";
import { useSlideStore } from "@/lib/stores/useSlideStore";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useT } from "@/lib/i18n";

export default function SlidePanel() {
  const t = useT();
  const slides = useSlideStore((s) => s.slides);
  const currentSlideIndex = useSlideStore((s) => s.currentSlideIndex);
  const setCurrentSlide = useSlideStore((s) => s.setCurrentSlide);
  const addSlide = useSlideStore((s) => s.addSlide);
  const deleteSlide = useSlideStore((s) => s.deleteSlide);
  const duplicateSlide = useSlideStore((s) => s.duplicateSlide);
  const reorderSlides = useSlideStore((s) => s.reorderSlides);

  return (
    <div className="flex flex-col h-full bg-gray-50 border-l border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {t.slides.title}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => addSlide()}
          title={t.slides.addSlide}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Slide List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            onClick={() => setCurrentSlide(index)}
            className={cn(
              "group relative cursor-pointer rounded-lg border-2 transition-all",
              index === currentSlideIndex
                ? "border-blue-500 shadow-sm"
                : "border-transparent hover:border-gray-300"
            )}
          >
            {/* Slide number badge */}
            <div
              className={cn(
                "absolute top-1 left-1 z-10 flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold",
                index === currentSlideIndex
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-600"
              )}
            >
              {index + 1}
            </div>

            {/* Thumbnail area */}
            <div className="aspect-video bg-white rounded-md overflow-hidden flex items-center justify-center">
              {slide.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={slide.thumbnail}
                  alt={slide.title}
                  className="w-full h-full object-contain"
                  draggable={false}
                />
              ) : slide.elements && slide.elements.length > 0 ? (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                  {slide.elements.length} {t.common.elements}
                </div>
              ) : (
                <div className="text-gray-300 text-xs">{t.common.empty}</div>
              )}
            </div>

            {/* Slide title */}
            <div className="px-1.5 py-1 text-[11px] text-gray-600 truncate">
              {slide.title}
            </div>

            {/* Action buttons on hover */}
            <div className="absolute top-1 right-1 hidden group-hover:flex gap-0.5">
              {index > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    reorderSlides(index, index - 1);
                  }}
                  className="p-0.5 rounded bg-white/80 hover:bg-white shadow-sm"
                  title={t.slides.moveUp}
                >
                  <ChevronUp className="h-3 w-3" />
                </button>
              )}
              {index < slides.length - 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    reorderSlides(index, index + 1);
                  }}
                  className="p-0.5 rounded bg-white/80 hover:bg-white shadow-sm"
                  title={t.slides.moveDown}
                >
                  <ChevronDown className="h-3 w-3" />
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  duplicateSlide(slide.id);
                }}
                className="p-0.5 rounded bg-white/80 hover:bg-white shadow-sm"
                title={t.common.duplicate}
              >
                <Copy className="h-3 w-3" />
              </button>
              {slides.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSlide(slide.id);
                  }}
                  className="p-0.5 rounded bg-white/80 hover:bg-red-50 shadow-sm text-red-500"
                  title={t.common.delete}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer with slide info */}
      <div className="px-3 py-2 border-t border-gray-200 text-xs text-gray-500 text-center">
        {currentSlideIndex + 1} / {slides.length}
      </div>
    </div>
  );
}
