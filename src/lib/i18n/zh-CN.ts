import type { Locale } from "./en";

const zhCN: Locale = {
  // ============ Common ============
  common: {
    appName: "DrawCast",
    close: "关闭",
    cancel: "取消",
    confirm: "确认",
    save: "保存",
    delete: "删除",
    duplicate: "复制",
    settings: "设置",
    preview: "预览",
    download: "下载",
    discard: "丢弃",
    generate: "生成",
    characters: "字符",
    empty: "空白",
    elements: "个元素",
    loading: "加载中...",
  },

  // ============ Landing Page ============
  landing: {
    title: "DrawCast",
    subtitle: "AI 驱动的白板录制工具",
    description:
      "上传你的脚本，让 AI 生成精美的 Excalidraw 风格白板幻灯片，然后配合提词器、光标特效、摄像头画中画和精美背景进行录制。一站式工具。",
    startCreating: "开始创作",
    getStartedNow: "立即开始",
    freeToUse: "免费使用，无需注册。所有数据保留在浏览器本地。",
    featuresHeading: "创建白板视频所需的一切",
    howItWorksHeading: "使用流程",
    footer:
      "AI 驱动的白板录制工具。基于 Excalidraw、Next.js 构建。",
    footerPrivacy: "你的 API 密钥和数据保留在浏览器中，我们不会存储你的内容。",
    // Features
    featureAITitle: "AI 内容生成",
    featureAIDesc:
      "上传你的脚本，AI 自动生成多页 Excalidraw 白板内容。可选择模板或使用自定义提示词。",
    featureSlidesTitle: "多页幻灯片",
    featureSlidesDesc:
      "像演示文稿一样创建多页幻灯片。自由导航、添加、删除、复制和排序。",
    featureRecordingTitle: "画布录制",
    featureRecordingDesc:
      "将白板录制为视频，配合精美背景、自定义宽高比和专业品质输出。",
    featureCursorTitle: "光标特效",
    featureCursorDesc:
      "自定义光标高亮和点击波纹效果。观众始终能跟随你的焦点。",
    featureTeleprompterTitle: "提词器",
    featureTeleprompterDesc:
      "内置自动滚动提词器。在你的屏幕上可见，但录制中不可见。",
    featureWebcamTitle: "摄像头画中画",
    featureWebcamDesc:
      "通过画中画添加摄像头。选择圆形或矩形，自定义大小和边框。",
    featureBackgroundTitle: "精美背景",
    featureBackgroundDesc:
      "绚丽的渐变和纯色背景，配合内边距和圆角，打造专业外观。",
    featureAspectTitle: "灵活的宽高比",
    featureAspectDesc:
      "支持 16:9、9:16、4:3、3:4、1:1 等多种比例。适配 YouTube、抖音、Instagram 等平台。",
    // How it works steps
    step1Title: "上传你的脚本",
    step1Desc: "粘贴你的内容、讲义或讲话要点。支持任意文本格式。",
    step2Title: "AI 生成白板幻灯片",
    step2Desc:
      "选择模板风格，让 AI 创建多页 Excalidraw 图表、图形和视觉布局。",
    step3Title: "自定义和调整",
    step3Desc:
      "使用完整的 Excalidraw 工具编辑任何幻灯片。调整背景、宽高比和光标效果。",
    step4Title: "录制并导出",
    step4Desc:
      "点击录制，配合提词器演示，导出适用于任何平台的精美视频。",
  },

  // ============ Metadata ============
  metadata: {
    title: "DrawCast - AI 驱动的白板录制",
    description:
      "使用 AI 生成 Excalidraw 风格的白板内容，配合提词器、光标特效和摄像头画中画进行录制。",
  },

  // ============ Editor Toolbar ============
  editor: {
    aiGenerate: "AI 生成",
    previousSlide: "上一页 (Alt+Left)",
    nextSlide: "下一页 (Alt+Right)",
    disableWebcam: "关闭摄像头",
    enableWebcam: "开启摄像头",
    disableMic: "关闭麦克风",
    enableMic: "开启麦克风",
    toggleTeleprompter: "切换提词器",
    toggleSlidePanel: "切换幻灯片面板",
  },

  // ============ Recording Controls ============
  recording: {
    record: "录制",
    resume: "继续",
    pause: "暂停",
    stopRecording: "停止录制",
    discardConfirmTitle: "丢弃录制？",
    discardConfirmDesc: "这将永久删除当前录制内容。此操作无法撤销。",
    previewRecording: "预览录制",
    converting: "转换中...",
    convertingToMp4: "正在转换为 MP4",
    downloadFormat: "下载 .{format}",
    recordingPreview: "录制预览",
    outputFormat: "输出格式：{format}",
    convertsOnDownload: "（下载时转换）",
  },

  // ============ Slides Panel ============
  slides: {
    title: "幻灯片",
    addSlide: "添加幻灯片",
    moveUp: "上移",
    moveDown: "下移",
  },

  // ============ Settings Dialog ============
  settings: {
    title: "设置",
    // Tabs
    tabAI: "AI",
    tabCanvas: "画布",
    tabBackground: "背景",
    tabCursor: "光标",
    tabWebcam: "摄像头",
    tabTeleprompter: "提词器",
    tabRecording: "录制",
    // AI Tab
    aiReady: "AI 就绪",
    aiProviderConfigured: "已配置 {provider} API 密钥。模型：{model}",
    apiKeyRequired: "需要 API 密钥",
    apiKeyRequiredDesc: "请在下方配置 API 密钥以启用 AI 内容生成。",
    aiProvider: "AI 服务商",
    openai: "OpenAI",
    openaiModels: "GPT-4o, GPT-4o-mini",
    anthropic: "Anthropic",
    anthropicModels: "Claude Sonnet, Opus",
    doubao: "豆包",
    doubaoModels: "Seed 2.0 Pro",
    doubaoVolcengine: "豆包（火山引擎）",
    apiKey: "API 密钥",
    apiKeyPlaceholderOpenAI: "sk-proj-...",
    apiKeyPlaceholderVolcengine: "ARK API Key",
    apiKeyPlaceholderAnthropic: "sk-ant-api03-...",
    apiKeyLocalStorage:
      "你的 API 密钥存储在浏览器本地（localStorage），不会发送到我们的服务器。",
    model: "模型",
    modelPlaceholder: "模型名称",
    modelRecommendedOpenAI:
      "推荐：gpt-4o（最佳质量）或 gpt-4o-mini（更快、更便宜）",
    modelRecommendedVolcengine:
      "推荐：doubao-seed-2-0-pro-260215（豆包 2.0 Pro）或 doubao-1-5-pro-256k-250115",
    modelRecommendedAnthropic:
      "推荐：claude-sonnet-4-20250514（最佳平衡）或 claude-opus-4-20250514（最高质量）",
    apiBaseUrl: "API 基础 URL",
    apiBaseUrlDefault:
      "默认：https://ark.cn-beijing.volces.com/api/v3（兼容 OpenAI 接口）",
    whereToGetKey: "获取 API 密钥：",
    volcengineArk: "火山引擎 ARK",
    // Canvas Tab
    aspectRatio: "宽高比",
    canvasPadding: "画布内边距：{value}px",
    cornerRoundness: "圆角大小：{value}px",
    canvasShadow: "画布阴影",
    // Background Tab
    backgroundType: "背景类型",
    bgColor: "纯色",
    bgGradient: "渐变",
    solidColor: "纯色",
    gradientPresets: "渐变预设",
    // Background preset names
    bgPurpleHaze: "紫色薄雾",
    bgOceanBlue: "海洋蓝",
    bgWarmSunset: "暖色夕阳",
    bgForestGreen: "森林绿",
    bgDarkSlate: "深色石板",
    bgSoftPink: "柔粉",
    bgNightSky: "夜空",
    bgMintFresh: "薄荷清新",
    // Cursor Tab
    enableCursorHighlight: "启用光标高亮",
    highlightColor: "高亮颜色",
    highlightSize: "高亮大小：{value}px",
    clickRipple: "点击波纹效果",
    rippleColor: "波纹颜色",
    // Webcam Tab
    webcamActive: "摄像头已开启。使用工具栏中的摄像头按钮切换。",
    webcamOff: "摄像头已关闭。使用工具栏中的摄像头按钮开启。",
    shape: "形状",
    circle: "圆形",
    rectangle: "矩形",
    webcamSize: "大小：{value}%",
    borderColor: "边框颜色",
    // Teleprompter Tab
    enableTeleprompter: "启用提词器",
    scriptText: "脚本文本",
    scriptPlaceholder: "在此输入提词器脚本...",
    fontSize: "字体大小：{value}px",
    scrollSpeed: "滚动速度：{value}x",
    opacity: "不透明度：{value}%",
    position: "位置",
    posTop: "顶部",
    posBottom: "底部",
    // Recording Tab
    exportFormat: "导出格式",
    mp4: "MP4",
    webm: "WEBM",
    mp4Desc: "最佳兼容性（推荐）",
    webmDesc: "导出更快，文件更大",
    mp4Note:
      "录制以 WebM 格式采集，下载时使用 FFmpeg WASM 转换为 MP4（在浏览器中运行）。",
    recordMicrophone: "录制麦克风",
    videoQuality: "视频质量",
    qualityLow: "低",
    qualityMedium: "中",
    qualityHigh: "高",
    frameRate: "帧率",
    // Footer
    resetAll: "重置所有设置",
    resetConfirmTitle: "重置所有设置？",
    resetConfirmDesc:
      "这将把所有设置恢复为默认值。你的 API 密钥也会被清除。此操作无法撤销。",
    // Language
    language: "语言",
  },

  // ============ AI Generate Dialog ============
  aiDialog: {
    title: "AI 内容生成器",
    description:
      "输入你的脚本并选择图表模板。AI 将生成针对 {ratio} 画布优化的 Excalidraw 白板幻灯片。",
    tabGenerate: "生成",
    tabSettings: "API 设置",
    scriptLabel: "你的脚本/内容",
    scriptPlaceholder:
      '在此粘贴你的内容。示例：\n\n- "说明 CI/CD 流水线流程：开发者推送代码、运行测试、构建 Docker 镜像..."\n- "对比 React 和 Vue：性能、学习曲线、生态系统..."\n- "产品路线图：Q1 发布 MVP，Q2 添加支付，Q3 移动应用..."',
    diagramTemplate: "图表模板",
    customInstructions: "自定义指令（可选）",
    customPlaceholder:
      "例如：使用蓝色配色方案、包含更多图表、重点在对比部分、使用中文文字...",
    canvasInfo: "画布：{ratio}（{width}x{height}px 有效区域）",
    generating: "生成中...",
    generateSlides: "生成幻灯片",
    generatedSlides: "已生成 {count} 页幻灯片！",
    // Errors
    errorEmptyScript: "请输入脚本内容。",
    errorNoApiKey: "请先在设置标签页中配置 API 密钥。",
    // AI Dialog Settings Tab
    apiKeyConfigured: "已配置 {provider} API 密钥",
    apiKeyNotSet: "未设置 API 密钥。配置后才能使用 AI 生成功能。",
    apiKeyLocalNote:
      "你的 API 密钥存储在浏览器本地，不会发送到我们的服务器。",
  },

  // ============ AI Templates ============
  templates: {
    flowchart: "流程图",
    flowchartDesc: "流程图、决策树、带箭头和判断菱形的分步工作流",
    architecture: "架构图",
    architectureDesc: "系统架构、微服务、网络拓扑、部署图",
    mindMap: "思维导图",
    mindMapDesc: "中心概念向外延伸子主题，放射状布局，适合头脑风暴",
    timeline: "时间线",
    timelineDesc: "按时间顺序的事件、项目路线图、历史序列、里程碑",
    comparison: "对比图",
    comparisonDesc: "并列对比、优缺点、功能矩阵、前后对比",
    techTutorial: "技术教程",
    techTutorialDesc: "架构图、代码流程、系统设计等技术可视化元素",
    productDemo: "产品演示",
    productDemoDesc: "功能展示、用户流程、产品演示的对比图表",
    knowledgeSharing: "知识分享",
    knowledgeSharingDesc: "教育插图、概念图、层次清晰的学习内容",
    businessPlan: "商业计划",
    businessPlanDesc: "战略框架、市场分析、财务概览、SWOT 分析、漏斗图",
    general: "通用",
    generalDesc: "灵活布局，适配任意内容类型，视觉效果均衡",
  },

  // ============ Teleprompter Overlay ============
  teleprompter: {
    title: "提词器",
  },

  // ============ Content Generator Messages ============
  contentGenerator: {
    generatingSlides: "正在生成幻灯片...",
    parsingResponse: "正在解析响应...",
    generatedCount: "已生成 {count} 页幻灯片！",
    errorNoApiKey: "未配置 API 密钥。请在设置中设置 API 密钥。",
    errorEmptyScript: "脚本内容为空。",
    errorEmptyResult: "AI 生成了空内容。请重试。",
    errorParseFailed: "解析 AI 响应失败：{error}",
    generationFailed: "生成失败",
    slideDefault: "幻灯片 {index}",
  },

  // ============ MP4 Converter ============
  converter: {
    loadingEncoder: "正在加载视频编码器...",
    startingConversion: "开始转换...",
    convertingPercent: "正在转换为 MP4... {percent}%",
    conversionComplete: "转换完成！",
    conversionFailed: "转换失败：{error}",
  },
};

export default zhCN;
