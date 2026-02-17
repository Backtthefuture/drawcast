import type { AISettings, AITemplateId, AIGenerationResult, AspectRatio } from "@/types";
import { buildTemplatePrompt } from "@/constants/ai-prompts";
import { getCanvasDimensions } from "@/constants/aspect-ratios";

export class ContentGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentGenerationError";
  }
}

function buildUserPrompt(script: string, customPrompt?: string): string {
  let prompt = `Generate Excalidraw whiteboard slides for the following content. Split it into logical slides (one per major section/concept). Each slide should have a clear visual layout with proper shapes, labels, and arrows.\n\n`;

  if (customPrompt) {
    prompt += `Additional instructions: ${customPrompt}\n\n`;
  }

  prompt += `CONTENT:\n${script}\n\nRemember: Output ONLY valid JSON with the "slides" array. No markdown, no explanation. Use the skeleton format described in the system prompt — shapes with "label" property, proper arrows with "points", and standalone text for titles.`;
  return prompt;
}

async function callOpenAI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 8000,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ContentGenerationError(
      `OpenAI API error: ${response.status} - ${error.error?.message || "Unknown error"}`
    );
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

async function callAnthropic(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model,
      max_tokens: 8000,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ContentGenerationError(
      `Anthropic API error: ${response.status} - ${error.error?.message || "Unknown error"}`
    );
  }

  const data = await response.json();
  const content = data.content?.[0];
  return content?.text || "";
}

async function callVolcengine(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  baseUrl?: string
): Promise<string> {
  const endpoint = baseUrl
    ? `${baseUrl.replace(/\/$/, "")}/chat/completions`
    : "https://ark.cn-beijing.volces.com/api/v3/chat/completions";

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 8000,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new ContentGenerationError(
      `Volcengine ARK API error: ${response.status} - ${error.error?.message || error.message || "Unknown error"}`
    );
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

function parseAIResponse(raw: string): AIGenerationResult {
  // Try to extract JSON from the response
  let jsonStr = raw.trim();

  // Remove markdown code blocks if present
  if (jsonStr.startsWith("```")) {
    jsonStr = jsonStr.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
  }

  try {
    const parsed = JSON.parse(jsonStr);

    if (!parsed.slides || !Array.isArray(parsed.slides)) {
      throw new Error("Missing slides array");
    }

    // Validate each slide
    const slides = parsed.slides.map(
      (
        slide: { title?: string; elements?: any[]; script?: string },
        i: number
      ) => ({
        title: slide.title || `Slide ${i + 1}`,
        elements: Array.isArray(slide.elements) ? slide.elements : [],
        script: slide.script || "",
      })
    );

    return { slides };
  } catch (e) {
    throw new ContentGenerationError(
      `Failed to parse AI response: ${e instanceof Error ? e.message : "Invalid JSON"}`
    );
  }
}

export async function generateContent(
  settings: AISettings,
  script: string,
  templateId: AITemplateId,
  customPrompt?: string,
  onProgress?: (message: string) => void,
  aspectRatio?: AspectRatio
): Promise<AIGenerationResult> {
  if (!settings.apiKey) {
    throw new ContentGenerationError(
      "API key not configured. Please set your API key in Settings."
    );
  }

  if (!script.trim()) {
    throw new ContentGenerationError("Script content is empty.");
  }

  // Calculate canvas dimensions from aspect ratio
  const ratio = aspectRatio || { width: 16, height: 9, label: "16:9" };
  const { width: canvasWidth, height: canvasHeight } = getCanvasDimensions(ratio);

  // Build dynamic system prompt with canvas dimensions and template style
  const systemPrompt = buildTemplatePrompt(templateId, canvasWidth, canvasHeight);
  const userPrompt = buildUserPrompt(script, customPrompt);

  onProgress?.("Generating slides...");

  let rawResponse: string;

  if (settings.provider === "openai") {
    rawResponse = await callOpenAI(
      settings.apiKey,
      settings.model || "gpt-4o",
      systemPrompt,
      userPrompt
    );
  } else if (settings.provider === "volcengine") {
    rawResponse = await callVolcengine(
      settings.apiKey,
      settings.model || "doubao-seed-2-0-pro-260215",
      systemPrompt,
      userPrompt,
      settings.baseUrl
    );
  } else {
    rawResponse = await callAnthropic(
      settings.apiKey,
      settings.model || "claude-sonnet-4-20250514",
      systemPrompt,
      userPrompt
    );
  }

  onProgress?.("Parsing response...");

  const result = parseAIResponse(rawResponse);

  if (result.slides.length === 0) {
    throw new ContentGenerationError(
      "AI generated empty content. Please try again."
    );
  }

  onProgress?.(`Generated ${result.slides.length} slides!`);

  return result;
}

// Convert AI-generated elements to Excalidraw skeleton format
export function convertAIElementsToSkeleton(elements: object[]): object[] {
  return elements.map((el: any) => {
    const base: any = {
      type: el.type || "rectangle",
      x: el.x || 0,
      y: el.y || 0,
      strokeColor: el.strokeColor || "#1e1e1e",
      backgroundColor: el.backgroundColor || "transparent",
      fillStyle: el.fillStyle || "solid",
      strokeWidth: el.strokeWidth || 2,
      roughness: el.roughness ?? 1,
      opacity: el.opacity ?? 100,
    };

    // Width/height for shapes
    if (el.type !== "text") {
      base.width = el.width || 100;
      base.height = el.height || 50;
    }

    // Roundness for rounded rectangles
    if (el.roundness) {
      base.roundness = el.roundness;
    }

    // Text elements
    if (el.type === "text") {
      base.text = el.text || "";
      base.fontSize = el.fontSize || 20;
      base.fontFamily = el.fontFamily || 1;
      delete base.backgroundColor;
      delete base.fillStyle;
    }

    // Arrow and line elements
    if (el.type === "arrow" || el.type === "line") {
      base.points = el.points || [
        [0, 0],
        [el.width || 100, el.height || 0],
      ];
    }

    // Arrow heads
    if (el.type === "arrow") {
      if (el.endArrowhead !== undefined) base.endArrowhead = el.endArrowhead;
      else base.endArrowhead = "arrow";
      if (el.startArrowhead !== undefined) base.startArrowhead = el.startArrowhead;
    }

    // Label property for text inside shapes / on arrows
    if (el.label) {
      base.label = typeof el.label === "string"
        ? { text: el.label }
        : {
            text: el.label.text || el.label,
            ...(el.label.fontSize && { fontSize: el.label.fontSize }),
            ...(el.label.strokeColor && { strokeColor: el.label.strokeColor }),
          };
    }

    return base;
  });
}
