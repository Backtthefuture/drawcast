const en = {
  // ============ Common ============
  common: {
    appName: "DrawCast",
    close: "Close",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    delete: "Delete",
    duplicate: "Duplicate",
    settings: "Settings",
    preview: "Preview",
    download: "Download",
    discard: "Discard",
    generate: "Generate",
    characters: "characters",
    empty: "Empty",
    elements: "elements",
    loading: "Loading...",
  },

  // ============ Landing Page ============
  landing: {
    title: "DrawCast",
    subtitle: "AI-Powered Whiteboard Recording Tool",
    description:
      "Upload your script, let AI generate beautiful Excalidraw-style whiteboard slides, then record with teleprompter, cursor effects, webcam overlay, and gorgeous backgrounds. All in one tool.",
    startCreating: "Start Creating",
    getStartedNow: "Get Started Now",
    freeToUse:
      "Free to use. No sign-up required. All data stays in your browser.",
    featuresHeading: "Everything you need to create whiteboard videos",
    howItWorksHeading: "How it works",
    footer:
      "AI-powered whiteboard recording. Built with Excalidraw, Next.js, and love.",
    footerPrivacy:
      "Your API key and data stay in your browser. We never store your content.",
    // Features
    featureAITitle: "AI Content Generation",
    featureAIDesc:
      "Upload your script and AI generates multi-page Excalidraw whiteboard content automatically. Choose from templates or use custom prompts.",
    featureSlidesTitle: "Multi-Page Slides",
    featureSlidesDesc:
      "Create multiple slides like a presentation. Navigate, add, delete, duplicate, and reorder slides freely.",
    featureRecordingTitle: "Canvas Recording",
    featureRecordingDesc:
      "Record your whiteboard as video with beautiful backgrounds, customizable aspect ratios, and professional quality output.",
    featureCursorTitle: "Cursor Effects",
    featureCursorDesc:
      "Highlight your cursor with customizable glow and click ripple effects. Your audience always knows where to look.",
    featureTeleprompterTitle: "Teleprompter",
    featureTeleprompterDesc:
      "Built-in teleprompter with auto-scroll. Visible on your screen but invisible in the recording.",
    featureWebcamTitle: "Webcam Overlay",
    featureWebcamDesc:
      "Add your face with picture-in-picture webcam. Choose circle or rectangle, customize size and border.",
    featureBackgroundTitle: "Beautiful Backgrounds",
    featureBackgroundDesc:
      "Gorgeous gradient and solid color backgrounds with padding and rounded corners for a professional look.",
    featureAspectTitle: "Flexible Aspect Ratios",
    featureAspectDesc:
      "Output in 16:9, 9:16, 4:3, 3:4, 1:1 and more. Perfect for YouTube, TikTok, Instagram, or any platform.",
    // How it works steps
    step1Title: "Upload your script",
    step1Desc:
      "Paste your content, lecture notes, or talking points. Supports any text format.",
    step2Title: "AI generates whiteboard slides",
    step2Desc:
      "Choose a template style and let AI create multi-page Excalidraw diagrams, charts, and visual layouts.",
    step3Title: "Customize and tweak",
    step3Desc:
      "Edit any slide with full Excalidraw tools. Adjust background, aspect ratio, cursor effects.",
    step4Title: "Record and export",
    step4Desc:
      "Hit record, present with teleprompter, and export a polished video ready for any platform.",
  },

  // ============ Metadata ============
  metadata: {
    title: "DrawCast - AI-Powered Whiteboard Recording",
    description:
      "Generate Excalidraw-style whiteboard content with AI, record with teleprompter, cursor effects, and webcam overlay.",
  },

  // ============ Editor Toolbar ============
  editor: {
    aiGenerate: "AI Generate",
    previousSlide: "Previous slide (Alt+Left)",
    nextSlide: "Next slide (Alt+Right)",
    disableWebcam: "Disable webcam",
    enableWebcam: "Enable webcam",
    disableMic: "Disable microphone",
    enableMic: "Enable microphone",
    toggleTeleprompter: "Toggle teleprompter",
    toggleSlidePanel: "Toggle slide panel",
  },

  // ============ Recording Controls ============
  recording: {
    record: "Record",
    resume: "Resume",
    pause: "Pause",
    stopRecording: "Stop recording",
    discardConfirmTitle: "Discard Recording?",
    discardConfirmDesc:
      "This will permanently delete the current recording. This action cannot be undone.",
    previewRecording: "Preview recording",
    converting: "Converting...",
    convertingToMp4: "Converting to MP4",
    downloadFormat: "Download .{format}",
    recordingPreview: "Recording Preview",
    outputFormat: "Output: {format}",
    convertsOnDownload: " (converts on download)",
  },

  // ============ Slides Panel ============
  slides: {
    title: "Slides",
    addSlide: "Add slide",
    moveUp: "Move up",
    moveDown: "Move down",
  },

  // ============ Settings Dialog ============
  settings: {
    title: "Settings",
    // Tabs
    tabAI: "AI",
    tabCanvas: "Canvas",
    tabBackground: "Background",
    tabCursor: "Cursor",
    tabWebcam: "Webcam",
    tabTeleprompter: "Teleprompter",
    tabRecording: "Recording",
    // AI Tab
    aiReady: "AI Ready",
    aiProviderConfigured: "{provider} API key configured. Model: {model}",
    apiKeyRequired: "API Key Required",
    apiKeyRequiredDesc:
      "Configure your API key below to enable AI content generation.",
    aiProvider: "AI Provider",
    openai: "OpenAI",
    openaiModels: "GPT-4o, GPT-4o-mini",
    anthropic: "Anthropic",
    anthropicModels: "Claude Sonnet, Opus",
    doubao: "Doubao",
    doubaoModels: "Seed 2.0 Pro",
    doubaoVolcengine: "Doubao (Volcengine)",
    apiKey: "API Key",
    apiKeyPlaceholderOpenAI: "sk-proj-...",
    apiKeyPlaceholderVolcengine: "ARK API Key",
    apiKeyPlaceholderAnthropic: "sk-ant-api03-...",
    apiKeyLocalStorage:
      "Your API key is stored locally in your browser (localStorage) and never sent to our servers.",
    model: "Model",
    modelPlaceholder: "Model name",
    modelRecommendedOpenAI:
      "Recommended: gpt-4o (best quality) or gpt-4o-mini (faster, cheaper)",
    modelRecommendedVolcengine:
      "Recommended: doubao-seed-2-0-pro-260215 (Doubao 2.0 Pro) or doubao-1-5-pro-256k-250115",
    modelRecommendedAnthropic:
      "Recommended: claude-sonnet-4-20250514 (best balance) or claude-opus-4-20250514 (highest quality)",
    apiBaseUrl: "API Base URL",
    apiBaseUrlDefault:
      "Default: https://ark.cn-beijing.volces.com/api/v3 (OpenAI-compatible)",
    whereToGetKey: "Where to get an API key:",
    volcengineArk: "Volcengine ARK",
    // Canvas Tab
    aspectRatio: "Aspect Ratio",
    canvasPadding: "Canvas Padding: {value}px",
    cornerRoundness: "Corner Roundness: {value}px",
    canvasShadow: "Canvas shadow",
    // Background Tab
    backgroundType: "Background Type",
    bgColor: "color",
    bgGradient: "gradient",
    solidColor: "Solid Color",
    gradientPresets: "Gradient Presets",
    // Background preset names
    bgPurpleHaze: "Purple Haze",
    bgOceanBlue: "Ocean Blue",
    bgWarmSunset: "Warm Sunset",
    bgForestGreen: "Forest Green",
    bgDarkSlate: "Dark Slate",
    bgSoftPink: "Soft Pink",
    bgNightSky: "Night Sky",
    bgMintFresh: "Mint Fresh",
    // Cursor Tab
    enableCursorHighlight: "Enable cursor highlight",
    highlightColor: "Highlight Color",
    highlightSize: "Highlight Size: {value}px",
    clickRipple: "Click ripple effect",
    rippleColor: "Ripple Color",
    // Webcam Tab
    webcamActive:
      "Webcam is active. Use the camera button in the toolbar to toggle.",
    webcamOff:
      "Webcam is off. Use the camera button in the toolbar to enable.",
    shape: "Shape",
    circle: "circle",
    rectangle: "rectangle",
    webcamSize: "Size: {value}%",
    borderColor: "Border Color",
    // Teleprompter Tab
    enableTeleprompter: "Enable teleprompter",
    scriptText: "Script Text",
    scriptPlaceholder: "Enter your teleprompter script here...",
    fontSize: "Font Size: {value}px",
    scrollSpeed: "Scroll Speed: {value}x",
    opacity: "Opacity: {value}%",
    position: "Position",
    posTop: "top",
    posBottom: "bottom",
    // Recording Tab
    exportFormat: "Export Format",
    mp4: "MP4",
    webm: "WEBM",
    mp4Desc: "Best compatibility (recommended)",
    webmDesc: "Faster export, larger file",
    mp4Note:
      "Recording captures in WebM, then converts to MP4 on download using FFmpeg WASM (runs in browser).",
    recordMicrophone: "Record microphone",
    videoQuality: "Video Quality",
    qualityLow: "low",
    qualityMedium: "medium",
    qualityHigh: "high",
    frameRate: "Frame Rate",
    // Footer
    resetAll: "Reset All Settings",
    resetConfirmTitle: "Reset All Settings?",
    resetConfirmDesc:
      "This will reset all settings to their defaults. Your API key will also be cleared. This action cannot be undone.",
    // Language
    language: "Language",
  },

  // ============ AI Generate Dialog ============
  aiDialog: {
    title: "AI Content Generator",
    description:
      "Enter your script and select a diagram template. AI will generate Excalidraw whiteboard slides optimized for your {ratio} canvas.",
    tabGenerate: "Generate",
    tabSettings: "API Settings",
    scriptLabel: "Your Script / Content",
    scriptPlaceholder:
      'Paste your content here. Examples:\n\n- "Explain the CI/CD pipeline process: developer pushes code, tests run, build Docker image..."\n- "Compare React vs Vue: performance, learning curve, ecosystem..."\n- "Product roadmap: Q1 launch MVP, Q2 add payments, Q3 mobile app..."',
    diagramTemplate: "Diagram Template",
    customInstructions: "Custom Instructions (Optional)",
    customPlaceholder:
      "e.g., Use blue color scheme, include more diagrams, focus on the comparison section, use Chinese text...",
    canvasInfo: "Canvas: {ratio} ({width}x{height}px effective area)",
    generating: "Generating...",
    generateSlides: "Generate Slides",
    generatedSlides: "Generated {count} slides!",
    // Errors
    errorEmptyScript: "Please enter your script content.",
    errorNoApiKey:
      "Please configure your API key in the Settings tab first.",
    // AI Dialog Settings Tab
    apiKeyConfigured: "{provider} API key configured",
    apiKeyNotSet:
      "API key not set. AI generation will not work until configured.",
    apiKeyLocalNote:
      "Your API key is stored locally in your browser and never sent to our servers.",
  },

  // ============ AI Templates ============
  templates: {
    flowchart: "Flowchart",
    flowchartDesc:
      "Process flows, decision trees, step-by-step workflows with arrows and decision diamonds",
    architecture: "Architecture",
    architectureDesc:
      "System architecture, microservices, network topology, deployment diagrams",
    mindMap: "Mind Map",
    mindMapDesc:
      "Central concept with branching sub-topics, radial layout for brainstorming",
    timeline: "Timeline",
    timelineDesc:
      "Chronological events, project roadmaps, historical sequences, milestones",
    comparison: "Comparison",
    comparisonDesc:
      "Side-by-side comparisons, pros/cons, feature matrices, before/after",
    techTutorial: "Tech Tutorial",
    techTutorialDesc:
      "Architecture diagrams, code flow, system design with technical visual elements",
    productDemo: "Product Demo",
    productDemoDesc:
      "Feature showcases, user flows, comparison charts for product presentations",
    knowledgeSharing: "Knowledge Sharing",
    knowledgeSharingDesc:
      "Educational illustrations, concept diagrams, learning content with clear hierarchy",
    businessPlan: "Business Plan",
    businessPlanDesc:
      "Strategy frameworks, market analysis, financial overviews, SWOT, funnels",
    general: "General",
    generalDesc:
      "Flexible layout that adapts to any content type with balanced visuals",
  },

  // ============ Teleprompter Overlay ============
  teleprompter: {
    title: "Teleprompter",
  },

  // ============ Content Generator Messages ============
  contentGenerator: {
    generatingSlides: "Generating slides...",
    parsingResponse: "Parsing response...",
    generatedCount: "Generated {count} slides!",
    errorNoApiKey:
      "API key not configured. Please set your API key in Settings.",
    errorEmptyScript: "Script content is empty.",
    errorEmptyResult: "AI generated empty content. Please try again.",
    errorParseFailed: "Failed to parse AI response: {error}",
    generationFailed: "Generation failed",
    slideDefault: "Slide {index}",
  },

  // ============ MP4 Converter ============
  converter: {
    loadingEncoder: "Loading video encoder...",
    startingConversion: "Starting conversion...",
    convertingPercent: "Converting to MP4... {percent}%",
    conversionComplete: "Conversion complete!",
    conversionFailed: "Conversion failed: {error}",
  },
};

// Recursively map all leaf values to `string` so translated locales can use any string value
type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]>;
};

export type Locale = DeepStringify<typeof en>;
export default en as Locale;
