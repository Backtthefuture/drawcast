import type { AspectRatio } from "@/types";

export const ASPECT_RATIOS: AspectRatio[] = [
  { width: 16, height: 9, label: "16:9" },
  { width: 9, height: 16, label: "9:16" },
  { width: 4, height: 3, label: "4:3" },
  { width: 3, height: 4, label: "3:4" },
  { width: 1, height: 1, label: "1:1" },
];

export const DEFAULT_ASPECT_RATIO = ASPECT_RATIOS[0]; // 16:9

// Base resolution for canvas rendering
export const BASE_WIDTH = 1920;

export function getCanvasDimensions(ratio: AspectRatio, baseWidth = BASE_WIDTH) {
  const height = Math.round(baseWidth * (ratio.height / ratio.width));
  return { width: baseWidth, height };
}

// For display in editor (scaled down)
export function getDisplayDimensions(
  ratio: AspectRatio,
  containerWidth: number,
  containerHeight: number
) {
  const canvasAspect = ratio.width / ratio.height;
  const containerAspect = containerWidth / containerHeight;

  let displayWidth: number;
  let displayHeight: number;

  if (canvasAspect > containerAspect) {
    displayWidth = containerWidth;
    displayHeight = containerWidth / canvasAspect;
  } else {
    displayHeight = containerHeight;
    displayWidth = containerHeight * canvasAspect;
  }

  return {
    width: Math.round(displayWidth),
    height: Math.round(displayHeight),
  };
}
