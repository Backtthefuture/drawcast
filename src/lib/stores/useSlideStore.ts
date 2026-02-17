import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import type { Slide } from "@/types";

function createEmptySlide(title?: string): Slide {
  return {
    id: uuidv4(),
    title: title || "Untitled",
    elements: [],
    appState: { viewBackgroundColor: "#ffffff" },
    files: {},
    thumbnail: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    aiGenerated: false,
    script: "",
  };
}

interface SlideStore {
  slides: Slide[];
  currentSlideIndex: number;

  // Actions
  addSlide: (slide?: Partial<Slide>) => void;
  insertSlides: (slides: Partial<Slide>[], afterIndex?: number) => void;
  deleteSlide: (id: string) => void;
  duplicateSlide: (id: string) => void;
  updateSlide: (id: string, updates: Partial<Slide>) => void;
  updateCurrentSlideContent: (
    elements: readonly any[],
    appState: Record<string, any>,
    files: Record<string, any>
  ) => void;
  reorderSlides: (startIndex: number, endIndex: number) => void;
  setCurrentSlide: (index: number) => void;
  goToNextSlide: () => void;
  goToPrevSlide: () => void;
  clearSlides: () => void;
  loadProject: (slides: Slide[]) => void;

  // Selectors
  getCurrentSlide: () => Slide | undefined;
}

export const useSlideStore = create<SlideStore>()(
  persist(
    (set, get) => ({
      slides: [createEmptySlide("Slide 1")],
      currentSlideIndex: 0,

      addSlide: (partial) => {
        const state = get();
        const newSlide = {
          ...createEmptySlide(`Slide ${state.slides.length + 1}`),
          ...partial,
        };
        set({
          slides: [...state.slides, newSlide],
          currentSlideIndex: state.slides.length,
        });
      },

      insertSlides: (partials, afterIndex) => {
        const state = get();
        const idx =
          afterIndex !== undefined ? afterIndex : state.slides.length - 1;
        const newSlides = partials.map((p, i) => ({
          ...createEmptySlide(`Slide ${idx + i + 2}`),
          ...p,
        }));
        const updated = [...state.slides];
        updated.splice(idx + 1, 0, ...newSlides);
        set({
          slides: updated,
          currentSlideIndex: idx + 1,
        });
      },

      deleteSlide: (id) => {
        const state = get();
        if (state.slides.length <= 1) return;
        const idx = state.slides.findIndex((s) => s.id === id);
        const newSlides = state.slides.filter((s) => s.id !== id);
        const newIndex = Math.min(
          state.currentSlideIndex,
          newSlides.length - 1
        );
        set({
          slides: newSlides,
          currentSlideIndex: idx <= state.currentSlideIndex ? newIndex : state.currentSlideIndex,
        });
      },

      duplicateSlide: (id) => {
        const state = get();
        const original = state.slides.find((s) => s.id === id);
        if (!original) return;
        const idx = state.slides.findIndex((s) => s.id === id);
        const copy: Slide = {
          ...original,
          id: uuidv4(),
          title: `${original.title} (copy)`,
          thumbnail: original.thumbnail,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        const newSlides = [...state.slides];
        newSlides.splice(idx + 1, 0, copy);
        set({
          slides: newSlides,
          currentSlideIndex: idx + 1,
        });
      },

      updateSlide: (id, updates) => {
        set({
          slides: get().slides.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
          ),
        });
      },

      updateCurrentSlideContent: (elements, appState, files) => {
        const state = get();
        const slide = state.slides[state.currentSlideIndex];
        if (!slide) return;
        set({
          slides: state.slides.map((s) =>
            s.id === slide.id
              ? {
                  ...s,
                  elements: elements as any,
                  appState,
                  files: files as any,
                  updatedAt: Date.now(),
                }
              : s
          ),
        });
      },

      reorderSlides: (startIndex, endIndex) => {
        const state = get();
        const slides = [...state.slides];
        const [removed] = slides.splice(startIndex, 1);
        slides.splice(endIndex, 0, removed);
        set({ slides, currentSlideIndex: endIndex });
      },

      setCurrentSlide: (index) => {
        const state = get();
        if (index >= 0 && index < state.slides.length) {
          set({ currentSlideIndex: index });
        }
      },

      goToNextSlide: () => {
        const state = get();
        if (state.currentSlideIndex < state.slides.length - 1) {
          set({ currentSlideIndex: state.currentSlideIndex + 1 });
        }
      },

      goToPrevSlide: () => {
        const state = get();
        if (state.currentSlideIndex > 0) {
          set({ currentSlideIndex: state.currentSlideIndex - 1 });
        }
      },

      clearSlides: () => {
        set({
          slides: [createEmptySlide("Slide 1")],
          currentSlideIndex: 0,
        });
      },

      loadProject: (slides) => {
        set({ slides, currentSlideIndex: 0 });
      },

      getCurrentSlide: () => {
        const state = get();
        return state.slides[state.currentSlideIndex];
      },
    }),
    {
      name: "drawcast-slides",
    }
  )
);
