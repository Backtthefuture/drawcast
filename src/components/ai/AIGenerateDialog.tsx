"use client";

import React, { useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { useSlideStore } from "@/lib/stores/useSlideStore";
import {
  generateContent,
  convertAIElementsToSkeleton,
} from "@/lib/ai/content-generator";
import { AI_TEMPLATES } from "@/constants/ai-prompts";
import { getCanvasDimensions } from "@/constants/aspect-ratios";
import { useT } from "@/lib/i18n";
import type { AITemplateId } from "@/types";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  FileText,
  Wand2,
  Key,
  GitBranch,
  Network,
  Brain,
  Clock,
  Columns,
  Monitor,
  Presentation,
  BookOpen,
  Briefcase,
  LayoutGrid,
} from "lucide-react";

// Template icons mapping
const TEMPLATE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  flowchart: GitBranch,
  architecture: Network,
  "mind-map": Brain,
  timeline: Clock,
  comparison: Columns,
  "tech-tutorial": Monitor,
  "product-demo": Presentation,
  "knowledge-sharing": BookOpen,
  "business-plan": Briefcase,
  general: LayoutGrid,
};

// Template colors
const TEMPLATE_COLORS: Record<string, { border: string; bg: string }> = {
  flowchart: { border: "border-blue-500", bg: "bg-blue-50" },
  architecture: { border: "border-indigo-500", bg: "bg-indigo-50" },
  "mind-map": { border: "border-purple-500", bg: "bg-purple-50" },
  timeline: { border: "border-teal-500", bg: "bg-teal-50" },
  comparison: { border: "border-orange-500", bg: "bg-orange-50" },
  "tech-tutorial": { border: "border-cyan-500", bg: "bg-cyan-50" },
  "product-demo": { border: "border-green-500", bg: "bg-green-50" },
  "knowledge-sharing": { border: "border-amber-500", bg: "bg-amber-50" },
  "business-plan": { border: "border-gray-500", bg: "bg-gray-50" },
  general: { border: "border-violet-500", bg: "bg-violet-50" },
};

// Map template IDs to i18n keys
const TEMPLATE_I18N_KEYS: Record<string, { name: keyof typeof import("@/lib/i18n/en").default.templates; desc: keyof typeof import("@/lib/i18n/en").default.templates }> = {
  flowchart: { name: "flowchart", desc: "flowchartDesc" },
  architecture: { name: "architecture", desc: "architectureDesc" },
  "mind-map": { name: "mindMap", desc: "mindMapDesc" },
  timeline: { name: "timeline", desc: "timelineDesc" },
  comparison: { name: "comparison", desc: "comparisonDesc" },
  "tech-tutorial": { name: "techTutorial", desc: "techTutorialDesc" },
  "product-demo": { name: "productDemo", desc: "productDemoDesc" },
  "knowledge-sharing": { name: "knowledgeSharing", desc: "knowledgeSharingDesc" },
  "business-plan": { name: "businessPlan", desc: "businessPlanDesc" },
  general: { name: "general", desc: "generalDesc" },
};

interface AIGenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AIGenerateDialog({
  open,
  onOpenChange,
}: AIGenerateDialogProps) {
  const t = useT();
  const ai = useSettingsStore((s) => s.settings.ai);
  const aspectRatio = useSettingsStore((s) => s.settings.aspectRatio);
  const updateAI = useSettingsStore((s) => s.updateAI);
  const insertSlides = useSlideStore((s) => s.insertSlides);
  const currentSlideIndex = useSlideStore((s) => s.currentSlideIndex);

  const [script, setScript] = useState("");
  const [templateId, setTemplateId] = useState<AITemplateId>("flowchart");
  const [customPrompt, setCustomPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("generate");

  const providerDisplayName = ai.provider === "openai"
    ? t.settings.openai
    : ai.provider === "volcengine"
    ? t.settings.doubaoVolcengine
    : t.settings.anthropic;

  const handleGenerate = useCallback(async () => {
    if (!script.trim()) {
      setError(t.aiDialog.errorEmptyScript);
      return;
    }
    if (!ai.apiKey) {
      setError(t.aiDialog.errorNoApiKey);
      setActiveTab("settings");
      return;
    }

    setIsGenerating(true);
    setError("");
    setProgress("");

    try {
      const result = await generateContent(
        ai,
        script,
        templateId,
        customPrompt || undefined,
        (msg) => setProgress(msg),
        aspectRatio
      );

      // Convert AI-generated elements to Excalidraw skeletons and create slides
      const { convertToExcalidrawElements } = await import(
        "@excalidraw/excalidraw"
      );

      const newSlides = result.slides.map((slide) => {
        const skeletons = convertAIElementsToSkeleton(slide.elements);
        let elements: any[] = [];
        try {
          elements = convertToExcalidrawElements(skeletons as any);
        } catch (e) {
          console.warn("Failed to convert some elements:", e);
          elements = skeletons as any;
        }

        return {
          title: slide.title,
          elements,
          script: slide.script,
          aiGenerated: true,
        };
      });

      insertSlides(newSlides, currentSlideIndex);
      setProgress(t.aiDialog.generatedSlides.replace("{count}", String(newSlides.length)));

      // Close dialog after short delay
      setTimeout(() => {
        onOpenChange(false);
        setScript("");
        setProgress("");
      }, 1000);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.contentGenerator.generationFailed);
    } finally {
      setIsGenerating(false);
    }
  }, [
    script,
    ai,
    templateId,
    customPrompt,
    aspectRatio,
    insertSlides,
    currentSlideIndex,
    onOpenChange,
    t,
  ]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            {t.aiDialog.title}
          </DialogTitle>
          <DialogDescription>
            {t.aiDialog.description.replace("{ratio}", aspectRatio.label)}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="generate" className="flex-1">
              <Wand2 className="h-3.5 w-3.5 mr-1.5" />
              {t.aiDialog.tabGenerate}
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex-1">
              <Key className="h-3.5 w-3.5 mr-1.5" />
              {t.aiDialog.tabSettings}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="generate" className="space-y-4 mt-4">
            {/* Script Input */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                <FileText className="h-3.5 w-3.5 inline mr-1" />
                {t.aiDialog.scriptLabel}
              </label>
              <textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder={t.aiDialog.scriptPlaceholder}
                className="w-full h-36 p-3 border rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1">
                {script.length} {t.common.characters}
              </p>
            </div>

            {/* Template Selection */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                {t.aiDialog.diagramTemplate}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {AI_TEMPLATES.map((tmpl) => {
                  const Icon = TEMPLATE_ICONS[tmpl.id] || LayoutGrid;
                  const colors = TEMPLATE_COLORS[tmpl.id] || {
                    border: "border-gray-500",
                    bg: "bg-gray-50",
                  };
                  const isSelected = templateId === tmpl.id;
                  const i18nKeys = TEMPLATE_I18N_KEYS[tmpl.id];
                  return (
                    <button
                      key={tmpl.id}
                      onClick={() => setTemplateId(tmpl.id)}
                      className={`p-2 rounded-md border text-center transition-all ${
                        isSelected
                          ? `${colors.border} ${colors.bg} ring-1 ring-offset-1 ${colors.border.replace("border-", "ring-")}`
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 mx-auto mb-1 ${
                          isSelected ? "text-gray-800" : "text-gray-500"
                        }`}
                      />
                      <div className="text-xs font-medium leading-tight">
                        {i18nKeys ? t.templates[i18nKeys.name] : tmpl.name}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                {(() => {
                  const keys = TEMPLATE_I18N_KEYS[templateId];
                  return keys ? t.templates[keys.desc] : AI_TEMPLATES.find((tmpl) => tmpl.id === templateId)?.description;
                })()}
              </p>
            </div>

            {/* Custom Prompt */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.aiDialog.customInstructions}
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder={t.aiDialog.customPlaceholder}
                className="w-full h-16 p-3 border rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Canvas info */}
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <LayoutGrid className="h-3 w-3" />
              {t.aiDialog.canvasInfo
                .replace("{ratio}", aspectRatio.label)
                .replace("{width}", String(getCanvasDimensions(aspectRatio).width))
                .replace("{height}", String(getCanvasDimensions(aspectRatio).height))}
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Progress */}
            {progress && (
              <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                {isGenerating && (
                  <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
                )}
                <p className="text-sm text-blue-700">{progress}</p>
              </div>
            )}

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !script.trim()}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t.aiDialog.generating}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  {t.aiDialog.generateSlides}
                </>
              )}
            </Button>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4 mt-4">
            {/* Provider */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                {t.settings.aiProvider}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() =>
                    updateAI({ provider: "openai", model: "gpt-4o", baseUrl: "" })
                  }
                  className={`p-2.5 rounded-md border text-center transition-all ${
                    ai.provider === "openai"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-sm font-medium">{t.settings.openai}</div>
                  <div className="text-[11px] text-gray-500">GPT-4o</div>
                </button>
                <button
                  onClick={() =>
                    updateAI({
                      provider: "anthropic",
                      model: "claude-sonnet-4-20250514",
                      baseUrl: "",
                    })
                  }
                  className={`p-2.5 rounded-md border text-center transition-all ${
                    ai.provider === "anthropic"
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-sm font-medium">{t.settings.anthropic}</div>
                  <div className="text-[11px] text-gray-500">Claude</div>
                </button>
                <button
                  onClick={() =>
                    updateAI({
                      provider: "volcengine",
                      model: "doubao-seed-2-0-pro-260215",
                      baseUrl: "https://ark.cn-beijing.volces.com/api/v3",
                    })
                  }
                  className={`p-2.5 rounded-md border text-center transition-all ${
                    ai.provider === "volcengine"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-sm font-medium">{t.settings.doubao}</div>
                  <div className="text-[11px] text-gray-500">Seed 2.0 Pro</div>
                </button>
              </div>
            </div>

            {/* API Key */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.settings.apiKey}
              </label>
              <input
                type="password"
                value={ai.apiKey}
                onChange={(e) => updateAI({ apiKey: e.target.value })}
                placeholder={
                  ai.provider === "openai"
                    ? "sk-..."
                    : ai.provider === "volcengine"
                    ? "ARK API Key"
                    : "sk-ant-..."
                }
                className="w-full p-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1">
                {t.aiDialog.apiKeyLocalNote}
              </p>
            </div>

            {/* Model */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                {t.settings.model}
              </label>
              <input
                type="text"
                value={ai.model}
                onChange={(e) => updateAI({ model: e.target.value })}
                placeholder={t.settings.modelPlaceholder}
                className="w-full p-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Base URL - for Volcengine */}
            {ai.provider === "volcengine" && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  {t.settings.apiBaseUrl}
                </label>
                <input
                  type="text"
                  value={ai.baseUrl || ""}
                  onChange={(e) => updateAI({ baseUrl: e.target.value })}
                  placeholder="https://ark.cn-beijing.volces.com/api/v3"
                  className="w-full p-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            )}

            {/* Status */}
            <div
              className={`p-3 rounded-md border ${
                ai.apiKey
                  ? "bg-green-50 border-green-200"
                  : "bg-yellow-50 border-yellow-200"
              }`}
            >
              <p
                className={`text-sm ${
                  ai.apiKey ? "text-green-700" : "text-yellow-700"
                }`}
              >
                {ai.apiKey
                  ? t.aiDialog.apiKeyConfigured.replace("{provider}", providerDisplayName)
                  : t.aiDialog.apiKeyNotSet}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
