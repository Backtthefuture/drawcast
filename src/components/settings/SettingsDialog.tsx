"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { ASPECT_RATIOS } from "@/constants/aspect-ratios";
import { useLocale, useT } from "@/lib/i18n";
import { LOCALE_LABELS } from "@/lib/i18n/context";
import type { LocaleCode } from "@/lib/i18n";
import {
  Monitor,
  Palette,
  MousePointer,
  Camera,
  ScrollText,
  Video,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const PRESET_BACKGROUNDS = [
  { key: "bgPurpleHaze" as const, colors: ["#667eea", "#764ba2"], angle: 135 },
  { key: "bgOceanBlue" as const, colors: ["#2193b0", "#6dd5ed"], angle: 135 },
  { key: "bgWarmSunset" as const, colors: ["#f857a6", "#ff5858"], angle: 135 },
  { key: "bgForestGreen" as const, colors: ["#134e5e", "#71b280"], angle: 135 },
  { key: "bgDarkSlate" as const, colors: ["#0f0c29", "#302b63"], angle: 135 },
  { key: "bgSoftPink" as const, colors: ["#ffecd2", "#fcb69f"], angle: 135 },
  { key: "bgNightSky" as const, colors: ["#141e30", "#243b55"], angle: 180 },
  { key: "bgMintFresh" as const, colors: ["#00b09b", "#96c93d"], angle: 135 },
];

const PRESET_SOLID_COLORS = [
  "#1e1e2e",
  "#0f172a",
  "#1a1a2e",
  "#16213e",
  "#f8fafc",
  "#f1f5f9",
  "#e2e8f0",
  "#fef3c7",
];

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SettingsDialog({
  open,
  onOpenChange,
}: SettingsDialogProps) {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const [resetConfirm, setResetConfirm] = useState(false);
  const settings = useSettingsStore((s) => s.settings);
  const updateAspectRatio = useSettingsStore((s) => s.updateAspectRatio);
  const updateCanvasPadding = useSettingsStore((s) => s.updateCanvasPadding);
  const updateCanvasRoundness = useSettingsStore((s) => s.updateCanvasRoundness);
  const updateCanvasShadow = useSettingsStore((s) => s.updateCanvasShadow);
  const updateBackground = useSettingsStore((s) => s.updateBackground);
  const updateWebcam = useSettingsStore((s) => s.updateWebcam);
  const updateTeleprompter = useSettingsStore((s) => s.updateTeleprompter);
  const updateCursor = useSettingsStore((s) => s.updateCursor);
  const updateRecording = useSettingsStore((s) => s.updateRecording);
  const updateAI = useSettingsStore((s) => s.updateAI);
  const resetToDefaults = useSettingsStore((s) => s.resetToDefaults);

  const providerDisplayName = settings.ai.provider === "openai"
    ? t.settings.openai
    : settings.ai.provider === "volcengine"
    ? t.settings.doubaoVolcengine
    : t.settings.anthropic;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.settings.title}</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="ai">
          <TabsList className="w-full flex-wrap h-auto gap-1 p-1">
            <TabsTrigger value="ai" className="text-xs gap-1">
              <Sparkles className="h-3 w-3" /> {t.settings.tabAI}
            </TabsTrigger>
            <TabsTrigger value="canvas" className="text-xs gap-1">
              <Monitor className="h-3 w-3" /> {t.settings.tabCanvas}
            </TabsTrigger>
            <TabsTrigger value="background" className="text-xs gap-1">
              <Palette className="h-3 w-3" /> {t.settings.tabBackground}
            </TabsTrigger>
            <TabsTrigger value="cursor" className="text-xs gap-1">
              <MousePointer className="h-3 w-3" /> {t.settings.tabCursor}
            </TabsTrigger>
            <TabsTrigger value="webcam" className="text-xs gap-1">
              <Camera className="h-3 w-3" /> {t.settings.tabWebcam}
            </TabsTrigger>
            <TabsTrigger value="teleprompter" className="text-xs gap-1">
              <ScrollText className="h-3 w-3" /> {t.settings.tabTeleprompter}
            </TabsTrigger>
            <TabsTrigger value="recording" className="text-xs gap-1">
              <Video className="h-3 w-3" /> {t.settings.tabRecording}
            </TabsTrigger>
          </TabsList>

          {/* AI / API Settings */}
          <TabsContent value="ai" className="space-y-5 mt-4">
            {/* Status Banner */}
            {settings.ai.apiKey ? (
              <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-green-800">
                    {t.settings.aiReady}
                  </p>
                  <p className="text-xs text-green-600">
                    {t.settings.aiProviderConfigured
                      .replace("{provider}", providerDisplayName)
                      .replace("{model}", settings.ai.model)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">
                    {t.settings.apiKeyRequired}
                  </p>
                  <p className="text-xs text-amber-600">
                    {t.settings.apiKeyRequiredDesc}
                  </p>
                </div>
              </div>
            )}

            {/* Provider Selection */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                {t.settings.aiProvider}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => updateAI({ provider: "openai", model: "gpt-4o", baseUrl: "" })}
                  className={cn(
                    "p-3 rounded-lg border-2 text-left transition-all",
                    settings.ai.provider === "openai"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <div className="text-sm font-semibold text-gray-900">{t.settings.openai}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{t.settings.openaiModels}</div>
                </button>
                <button
                  onClick={() => updateAI({ provider: "anthropic", model: "claude-sonnet-4-20250514", baseUrl: "" })}
                  className={cn(
                    "p-3 rounded-lg border-2 text-left transition-all",
                    settings.ai.provider === "anthropic"
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <div className="text-sm font-semibold text-gray-900">{t.settings.anthropic}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{t.settings.anthropicModels}</div>
                </button>
                <button
                  onClick={() => updateAI({ provider: "volcengine", model: "doubao-seed-2-0-pro-260215", baseUrl: "https://ark.cn-beijing.volces.com/api/v3" })}
                  className={cn(
                    "p-3 rounded-lg border-2 text-left transition-all",
                    settings.ai.provider === "volcengine"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <div className="text-sm font-semibold text-gray-900">{t.settings.doubao}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">{t.settings.doubaoModels}</div>
                </button>
              </div>
            </div>

            {/* API Key */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.settings.apiKey}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={settings.ai.apiKey}
                  onChange={(e) => updateAI({ apiKey: e.target.value })}
                  placeholder={
                    settings.ai.provider === "openai"
                      ? t.settings.apiKeyPlaceholderOpenAI
                      : settings.ai.provider === "volcengine"
                      ? t.settings.apiKeyPlaceholderVolcengine
                      : t.settings.apiKeyPlaceholderAnthropic
                  }
                  className="w-full p-3 pr-10 border-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                />
                {settings.ai.apiKey && (
                  <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                )}
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                {t.settings.apiKeyLocalStorage}
              </p>
            </div>

            {/* Model */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.settings.model}
              </label>
              <input
                type="text"
                value={settings.ai.model}
                onChange={(e) => updateAI({ model: e.target.value })}
                placeholder={t.settings.modelPlaceholder}
                className="w-full p-3 border-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1.5">
                {settings.ai.provider === "openai"
                  ? t.settings.modelRecommendedOpenAI
                  : settings.ai.provider === "volcengine"
                  ? t.settings.modelRecommendedVolcengine
                  : t.settings.modelRecommendedAnthropic}
              </p>
            </div>

            {/* Base URL - only for Volcengine */}
            {settings.ai.provider === "volcengine" && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  {t.settings.apiBaseUrl}
                </label>
                <input
                  type="text"
                  value={settings.ai.baseUrl || ""}
                  onChange={(e) => updateAI({ baseUrl: e.target.value })}
                  placeholder="https://ark.cn-beijing.volces.com/api/v3"
                  className="w-full p-3 border-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                />
                <p className="text-xs text-gray-400 mt-1.5">
                  {t.settings.apiBaseUrlDefault}
                </p>
              </div>
            )}

            {/* Help Links */}
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-2">{t.settings.whereToGetKey}</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {t.settings.openai} <ExternalLink className="h-3 w-3" />
                </a>
                <span className="text-gray-300">|</span>
                <a
                  href="https://console.anthropic.com/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {t.settings.anthropic} <ExternalLink className="h-3 w-3" />
                </a>
                <span className="text-gray-300">|</span>
                <a
                  href="https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {t.settings.volcengineArk} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </TabsContent>

          {/* Canvas & Aspect Ratio */}
          <TabsContent value="canvas" className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.aspectRatio}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.label}
                    onClick={() => updateAspectRatio(ratio)}
                    className={cn(
                      "p-2 rounded-md border text-center transition-all",
                      settings.aspectRatio.label === ratio.label
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div className="text-sm font-medium">{ratio.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.canvasPadding.replace("{value}", String(settings.canvasPadding))}
              </label>
              <Slider
                value={[settings.canvasPadding]}
                onValueChange={([v]) => updateCanvasPadding(v)}
                min={0}
                max={100}
                step={5}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.cornerRoundness.replace("{value}", String(settings.canvasRoundness))}
              </label>
              <Slider
                value={[settings.canvasRoundness]}
                onValueChange={([v]) => updateCanvasRoundness(v)}
                min={0}
                max={30}
                step={2}
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.canvasShadow}
                onChange={(e) => updateCanvasShadow(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">{t.settings.canvasShadow}</span>
            </label>
          </TabsContent>

          {/* Background */}
          <TabsContent value="background" className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.backgroundType}
              </label>
              <div className="flex gap-2">
                {(["color", "gradient"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => updateBackground({ type })}
                    className={cn(
                      "flex-1 p-2 rounded-md border text-sm transition-all",
                      settings.background.type === type
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {type === "color" ? t.settings.bgColor : t.settings.bgGradient}
                  </button>
                ))}
              </div>
            </div>

            {settings.background.type === "color" && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t.settings.solidColor}
                </label>
                <div className="grid grid-cols-8 gap-2">
                  {PRESET_SOLID_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateBackground({ color })}
                      className={cn(
                        "w-full aspect-square rounded-md border-2 transition-all",
                        settings.background.color === color
                          ? "border-blue-500 scale-110"
                          : "border-transparent hover:scale-105"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={settings.background.color}
                  onChange={(e) => updateBackground({ color: e.target.value })}
                  className="mt-2 w-full h-8 rounded cursor-pointer"
                />
              </div>
            )}

            {settings.background.type === "gradient" && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t.settings.gradientPresets}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_BACKGROUNDS.map((preset) => (
                    <button
                      key={preset.key}
                      onClick={() =>
                        updateBackground({
                          gradient: {
                            type: "linear",
                            colors: preset.colors,
                            angle: preset.angle,
                          },
                        })
                      }
                      className="p-2 rounded-md border hover:border-gray-400 transition-all"
                    >
                      <div
                        className="w-full aspect-video rounded"
                        style={{
                          background: `linear-gradient(${preset.angle}deg, ${preset.colors.join(", ")})`,
                        }}
                      />
                      <div className="text-[10px] text-gray-500 mt-1 text-center">
                        {t.settings[preset.key]}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Cursor */}
          <TabsContent value="cursor" className="space-y-4 mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.cursor.enabled}
                onChange={(e) =>
                  updateCursor({ enabled: e.target.checked })
                }
                className="rounded"
              />
              <span className="text-sm font-medium">
                {t.settings.enableCursorHighlight}
              </span>
            </label>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.highlightColor}
              </label>
              <input
                type="color"
                value={settings.cursor.highlightColor}
                onChange={(e) =>
                  updateCursor({ highlightColor: e.target.value })
                }
                className="w-full h-8 rounded cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.highlightSize.replace("{value}", String(settings.cursor.highlightSize))}
              </label>
              <Slider
                value={[settings.cursor.highlightSize]}
                onValueChange={([v]) => updateCursor({ highlightSize: v })}
                min={10}
                max={60}
                step={2}
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.cursor.rippleEnabled}
                onChange={(e) =>
                  updateCursor({ rippleEnabled: e.target.checked })
                }
                className="rounded"
              />
              <span className="text-sm">{t.settings.clickRipple}</span>
            </label>

            {settings.cursor.rippleEnabled && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t.settings.rippleColor}
                </label>
                <input
                  type="color"
                  value={settings.cursor.rippleColor}
                  onChange={(e) =>
                    updateCursor({ rippleColor: e.target.value })
                  }
                  className="w-full h-8 rounded cursor-pointer"
                />
              </div>
            )}
          </TabsContent>

          {/* Webcam */}
          <TabsContent value="webcam" className="space-y-4 mt-4">
            <div className={cn(
              "flex items-center gap-2 p-3 rounded-md border text-sm",
              settings.webcam.enabled
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-gray-50 border-gray-200 text-gray-500"
            )}>
              <Camera className="h-4 w-4 shrink-0" />
              {settings.webcam.enabled ? t.settings.webcamActive : t.settings.webcamOff}
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">{t.settings.shape}</label>
              <div className="flex gap-2">
                {(["circle", "rectangle"] as const).map((shape) => (
                  <button
                    key={shape}
                    onClick={() => updateWebcam({ shape })}
                    className={cn(
                      "flex-1 p-2 rounded-md border text-sm transition-all",
                      settings.webcam.shape === shape
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {shape === "circle" ? t.settings.circle : t.settings.rectangle}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.webcamSize.replace("{value}", String(settings.webcam.size))}
              </label>
              <Slider
                value={[settings.webcam.size]}
                onValueChange={([v]) => updateWebcam({ size: v })}
                min={10}
                max={40}
                step={2}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.borderColor}
              </label>
              <input
                type="color"
                value={settings.webcam.borderColor}
                onChange={(e) =>
                  updateWebcam({ borderColor: e.target.value })
                }
                className="w-full h-8 rounded cursor-pointer"
              />
            </div>
          </TabsContent>

          {/* Teleprompter */}
          <TabsContent value="teleprompter" className="space-y-4 mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.teleprompter.enabled}
                onChange={(e) =>
                  updateTeleprompter({ enabled: e.target.checked })
                }
                className="rounded"
              />
              <span className="text-sm font-medium">
                {t.settings.enableTeleprompter}
              </span>
            </label>

            <div>
              <label className="text-sm font-medium mb-1.5 block">
                {t.settings.scriptText}
              </label>
              <textarea
                value={settings.teleprompter.script}
                onChange={(e) =>
                  updateTeleprompter({ script: e.target.value })
                }
                placeholder={t.settings.scriptPlaceholder}
                className="w-full h-32 p-3 border rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.fontSize.replace("{value}", String(settings.teleprompter.fontSize))}
              </label>
              <Slider
                value={[settings.teleprompter.fontSize]}
                onValueChange={([v]) =>
                  updateTeleprompter({ fontSize: v })
                }
                min={14}
                max={48}
                step={2}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.scrollSpeed.replace("{value}", String(settings.teleprompter.speed))}
              </label>
              <Slider
                value={[settings.teleprompter.speed]}
                onValueChange={([v]) =>
                  updateTeleprompter({ speed: v })
                }
                min={0.5}
                max={10}
                step={0.5}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.opacity.replace("{value}", String(Math.round(settings.teleprompter.opacity * 100)))}
              </label>
              <Slider
                value={[settings.teleprompter.opacity]}
                onValueChange={([v]) =>
                  updateTeleprompter({ opacity: v })
                }
                min={0.3}
                max={1}
                step={0.05}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.position}
              </label>
              <div className="flex gap-2">
                {(["top", "bottom"] as const).map((pos) => (
                  <button
                    key={pos}
                    onClick={() => updateTeleprompter({ position: pos })}
                    className={cn(
                      "flex-1 p-2 rounded-md border text-sm transition-all",
                      settings.teleprompter.position === pos
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {pos === "top" ? t.settings.posTop : t.settings.posBottom}
                  </button>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Recording */}
          <TabsContent value="recording" className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.exportFormat}
              </label>
              <div className="flex gap-2">
                {(["mp4", "webm"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => updateRecording({ videoFormat: fmt })}
                    className={cn(
                      "flex-1 p-3 rounded-md border-2 text-left transition-all",
                      settings.recording.videoFormat === fmt
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div className="text-sm font-semibold uppercase">{fmt}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      {fmt === "mp4" ? t.settings.mp4Desc : t.settings.webmDesc}
                    </div>
                  </button>
                ))}
              </div>
              {settings.recording.videoFormat === "mp4" && (
                <p className="text-xs text-gray-400 mt-1.5">
                  {t.settings.mp4Note}
                </p>
              )}
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.recording.includeMicrophone}
                onChange={(e) =>
                  updateRecording({
                    includeMicrophone: e.target.checked,
                  })
                }
                className="rounded"
              />
              <span className="text-sm font-medium">{t.settings.recordMicrophone}</span>
            </label>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.videoQuality}
              </label>
              <div className="flex gap-2">
                {(["low", "medium", "high"] as const).map((q) => (
                  <button
                    key={q}
                    onClick={() => updateRecording({ quality: q })}
                    className={cn(
                      "flex-1 p-2 rounded-md border text-sm transition-all",
                      settings.recording.quality === q
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {q === "low" ? t.settings.qualityLow : q === "medium" ? t.settings.qualityMedium : t.settings.qualityHigh}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                {t.settings.frameRate}
              </label>
              <div className="flex gap-2">
                {([30, 60] as const).map((fps) => (
                  <button
                    key={fps}
                    onClick={() => updateRecording({ fps })}
                    className={cn(
                      "flex-1 p-2 rounded-md border text-sm transition-all",
                      settings.recording.fps === fps
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    {fps} FPS
                  </button>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Language & Reset */}
        <div className="pt-3 border-t flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-gray-400" />
            <label className="text-xs text-gray-500">{t.settings.language}</label>
            <div className="flex gap-1">
              {(Object.keys(LOCALE_LABELS) as LocaleCode[]).map((code) => (
                <button
                  key={code}
                  onClick={() => setLocale(code)}
                  className={cn(
                    "px-2 py-0.5 rounded text-xs transition-all",
                    locale === code
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  )}
                >
                  {LOCALE_LABELS[code]}
                </button>
              ))}
            </div>
          </div>
          {resetConfirm ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-600 font-medium">
                {t.settings.resetConfirmTitle}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetConfirm(false)}
                className="text-xs"
              >
                {t.common.cancel}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  resetToDefaults();
                  setResetConfirm(false);
                }}
                className="text-xs bg-red-500 hover:bg-red-600 text-white"
              >
                {t.common.confirm}
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setResetConfirm(true)}
              className="text-xs gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              {t.settings.resetAll}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
