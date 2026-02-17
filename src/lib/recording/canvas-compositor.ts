import type { BackgroundSettings, CursorSettings, WebcamSettings } from "@/types";

interface CursorState {
  x: number;
  y: number;
  visible: boolean;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  startTime: number;
}

export class CanvasCompositor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationFrameId: number | null = null;
  private isRunning = false;

  // Source elements
  private excalidrawCanvas: HTMLCanvasElement | null = null;
  private webcamVideo: HTMLVideoElement | null = null;

  // Excalidraw source dimensions (for cursor coordinate mapping)
  private sourceWidth: number;
  private sourceHeight: number;

  // State
  private cursor: CursorState = { x: 0, y: 0, visible: false };
  private ripples: Ripple[] = [];

  // Settings
  private background: BackgroundSettings;
  private cursorSettings: CursorSettings;
  private webcamSettings: WebcamSettings;
  private padding: number;
  private roundness: number;
  private shadow: boolean;

  constructor(
    width: number,
    height: number,
    background: BackgroundSettings,
    cursorSettings: CursorSettings,
    webcamSettings: WebcamSettings,
    padding: number,
    roundness: number,
    shadow: boolean
  ) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = width;
    this.canvas.height = height;
    this.sourceWidth = width;
    this.sourceHeight = height;
    this.ctx = this.canvas.getContext("2d")!;
    this.background = background;
    this.cursorSettings = cursorSettings;
    this.webcamSettings = webcamSettings;
    this.padding = padding;
    this.roundness = roundness;
    this.shadow = shadow;
  }

  resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.sourceWidth = width;
    this.sourceHeight = height;
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getStream(fps = 30): MediaStream {
    return this.canvas.captureStream(fps);
  }

  setExcalidrawCanvas(canvas: HTMLCanvasElement | null) {
    this.excalidrawCanvas = canvas;
  }

  setWebcamVideo(video: HTMLVideoElement | null) {
    this.webcamVideo = video;
  }

  updateCursor(x: number, y: number, visible: boolean) {
    this.cursor = { x, y, visible };
  }

  addRipple(x: number, y: number) {
    this.ripples.push({
      x,
      y,
      radius: 0,
      maxRadius: this.cursorSettings.highlightSize * 3,
      opacity: 0.6,
      startTime: Date.now(),
    });
  }

  updateSettings(
    background: BackgroundSettings,
    cursorSettings: CursorSettings,
    webcamSettings: WebcamSettings,
    padding: number,
    roundness: number,
    shadow: boolean
  ) {
    this.background = background;
    this.cursorSettings = cursorSettings;
    this.webcamSettings = webcamSettings;
    this.padding = padding;
    this.roundness = roundness;
    this.shadow = shadow;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.renderLoop();
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private renderLoop = () => {
    if (!this.isRunning) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Layer 1: Background
    this.renderBackground();

    // Layer 2: Excalidraw content
    this.renderExcalidraw();

    // Layer 3: Cursor effects
    if (this.cursorSettings.enabled) {
      this.renderCursorEffects();
    }

    // Layer 4: Webcam PiP
    if (this.webcamSettings.enabled && this.webcamVideo) {
      this.renderWebcam();
    }

    this.animationFrameId = requestAnimationFrame(this.renderLoop);
  };

  private renderBackground() {
    const { type, color, gradient } = this.background;
    const { width, height } = this.canvas;

    switch (type) {
      case "color":
        this.ctx.fillStyle = color;
        this.ctx.fillRect(0, 0, width, height);
        break;

      case "gradient": {
        let grad: CanvasGradient;
        if (gradient.type === "linear") {
          const angle = (gradient.angle * Math.PI) / 180;
          const cx = width / 2;
          const cy = height / 2;
          const length = Math.sqrt(width * width + height * height) / 2;
          grad = this.ctx.createLinearGradient(
            cx - Math.cos(angle) * length,
            cy - Math.sin(angle) * length,
            cx + Math.cos(angle) * length,
            cy + Math.sin(angle) * length
          );
        } else {
          grad = this.ctx.createRadialGradient(
            width / 2,
            height / 2,
            0,
            width / 2,
            height / 2,
            Math.max(width, height) / 2
          );
        }
        gradient.colors.forEach((c, i) => {
          grad.addColorStop(i / Math.max(gradient.colors.length - 1, 1), c);
        });
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, width, height);
        break;
      }

      case "image":
        // For image bg, we'd need to preload it. Fall back to color.
        this.ctx.fillStyle = color || "#1e1e2e";
        this.ctx.fillRect(0, 0, width, height);
        break;
    }
  }

  private renderExcalidraw() {
    if (!this.excalidrawCanvas) return;

    const { width, height } = this.canvas;
    const p = this.padding;
    const r = this.roundness;
    const contentW = width - p * 2;
    const contentH = height - p * 2;

    this.ctx.save();

    // Shadow
    if (this.shadow) {
      this.ctx.shadowColor = "rgba(0,0,0,0.3)";
      this.ctx.shadowBlur = 20;
      this.ctx.shadowOffsetX = 0;
      this.ctx.shadowOffsetY = 4;
    }

    // Rounded rectangle clip
    this.ctx.beginPath();
    this.ctx.roundRect(p, p, contentW, contentH, r);
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fill();

    // Reset shadow before drawing content
    this.ctx.shadowColor = "transparent";
    this.ctx.shadowBlur = 0;
    this.ctx.shadowOffsetX = 0;
    this.ctx.shadowOffsetY = 0;

    this.ctx.beginPath();
    this.ctx.roundRect(p, p, contentW, contentH, r);
    this.ctx.clip();

    // Draw Excalidraw content
    this.ctx.drawImage(
      this.excalidrawCanvas,
      0,
      0,
      this.excalidrawCanvas.width,
      this.excalidrawCanvas.height,
      p,
      p,
      contentW,
      contentH
    );

    this.ctx.restore();
  }

  private renderCursorEffects() {
    if (!this.cursor.visible) return;

    const { x, y } = this.cursor;
    const { highlightColor, highlightSize, rippleEnabled, rippleColor } =
      this.cursorSettings;

    // Map cursor coords from excalidraw to composite canvas
    const p = this.padding;
    const contentW = this.canvas.width - p * 2;
    const contentH = this.canvas.height - p * 2;
    const cx = p + (x / this.sourceWidth) * contentW;
    const cy = p + (y / this.sourceHeight) * contentH;

    // Cursor highlight (glow circle)
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, highlightSize, 0, Math.PI * 2);
    this.ctx.fillStyle = highlightColor + "40"; // 25% opacity
    this.ctx.fill();

    // Inner dot
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    this.ctx.fillStyle = highlightColor;
    this.ctx.fill();
    this.ctx.restore();

    // Ripple effects
    if (rippleEnabled) {
      const now = Date.now();
      this.ripples = this.ripples.filter((r) => r.opacity > 0.01);

      for (const ripple of this.ripples) {
        const elapsed = now - ripple.startTime;
        const progress = Math.min(elapsed / 600, 1);
        ripple.radius = ripple.maxRadius * progress;
        ripple.opacity = 0.6 * (1 - progress);

        const rx = p + (ripple.x / this.sourceWidth) * contentW;
        const ry = p + (ripple.y / this.sourceHeight) * contentH;

        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(rx, ry, ripple.radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = rippleColor;
        this.ctx.globalAlpha = ripple.opacity;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        this.ctx.restore();
      }
    }
  }

  private renderWebcam() {
    if (!this.webcamVideo || !this.webcamSettings.enabled) return;

    const { shape, size, position, borderColor, borderWidth } =
      this.webcamSettings;
    const { width, height } = this.canvas;

    // Calculate webcam dimensions
    const wcSize = (height * size) / 100;
    const wcX = (width * position.x) / 100 - wcSize / 2;
    const wcY = (height * position.y) / 100 - wcSize / 2;

    this.ctx.save();

    if (shape === "circle") {
      // Circle clip
      this.ctx.beginPath();
      this.ctx.arc(
        wcX + wcSize / 2,
        wcY + wcSize / 2,
        wcSize / 2,
        0,
        Math.PI * 2
      );
      this.ctx.clip();
    } else {
      // Rectangle clip with rounded corners
      this.ctx.beginPath();
      this.ctx.roundRect(wcX, wcY, wcSize, wcSize, 8);
      this.ctx.clip();
    }

    // Draw webcam video (mirror horizontally)
    this.ctx.translate(wcX + wcSize, wcY);
    this.ctx.scale(-1, 1);
    this.ctx.drawImage(this.webcamVideo, 0, 0, wcSize, wcSize);
    this.ctx.restore();

    // Draw border
    if (borderWidth > 0) {
      this.ctx.save();
      this.ctx.strokeStyle = borderColor;
      this.ctx.lineWidth = borderWidth;

      if (shape === "circle") {
        this.ctx.beginPath();
        this.ctx.arc(
          wcX + wcSize / 2,
          wcY + wcSize / 2,
          wcSize / 2,
          0,
          Math.PI * 2
        );
        this.ctx.stroke();
      } else {
        this.ctx.beginPath();
        this.ctx.roundRect(wcX, wcY, wcSize, wcSize, 8);
        this.ctx.stroke();
      }

      this.ctx.restore();
    }
  }

  destroy() {
    this.stop();
    this.excalidrawCanvas = null;
    this.webcamVideo = null;
  }
}
