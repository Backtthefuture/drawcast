import type { AITemplate } from "@/types";

/**
 * Build the base system prompt with dynamic canvas dimensions.
 * The canvas size is injected based on the user's chosen aspect ratio.
 */
export function buildExcalidrawSystemPrompt(
  canvasWidth: number,
  canvasHeight: number
): string {
  const padX = 60;
  const padY = 60;
  const maxX = canvasWidth - padX;
  const maxY = canvasHeight - padY;

  return `You are an expert Excalidraw whiteboard diagram generator. You create visually appealing, well-structured whiteboard slides using the Excalidraw element skeleton format.

## OUTPUT FORMAT

You MUST output ONLY valid JSON. No markdown, no explanation, no comments. The JSON structure:

{
  "slides": [
    {
      "title": "Slide Title",
      "elements": [ ...element skeletons... ],
      "script": "Narration text for this slide"
    }
  ]
}

## CANVAS DIMENSIONS

The user's canvas is ${canvasWidth}x${canvasHeight} pixels.
- Keep ALL elements within x: ${padX}-${maxX}, y: ${padY}-${maxY}
- Leave at least 30px gap between elements
- Title area: y ${padY}-${padY + 60}
- Main content area: y ${padY + 80}-${maxY}

## EXCALIDRAW ELEMENT SKELETON FORMAT

Use the ExcalidrawElementSkeleton format. You only need to specify minimal properties — the system auto-generates IDs, groups, and computed fields.

### Shape Elements (rectangle, ellipse, diamond)

{
  "type": "rectangle",
  "x": 100,
  "y": 200,
  "width": 200,
  "height": 80,
  "backgroundColor": "#a5d8ff",
  "fillStyle": "solid",
  "strokeColor": "#1e1e1e",
  "strokeWidth": 2,
  "roundness": { "type": 3 },
  "label": {
    "text": "Box Label"
  }
}

IMPORTANT RULES for shapes:
- ALWAYS use "label" property for text inside shapes (never place separate text elements on top)
- "roundness": { "type": 3 } gives rounded corners on rectangles
- "fillStyle": "solid" | "hachure" | "cross-hatch"
- "roughness": 0 (clean) | 1 (slight hand-drawn) | 2 (very sketchy)

### Text Elements (standalone text)

{
  "type": "text",
  "x": 100,
  "y": 50,
  "text": "Title Text",
  "fontSize": 36,
  "fontFamily": 1
}

Font sizes:
- Main title: 36-44
- Section title: 28-32
- Body / labels: 18-24
- Small annotations: 14-16

fontFamily: 1 (Virgil/hand-drawn), 2 (Helvetica), 3 (Cascadia/monospace)

### Arrow Elements

{
  "type": "arrow",
  "x": 300,
  "y": 240,
  "width": 120,
  "height": 0,
  "points": [[0, 0], [120, 0]],
  "strokeColor": "#1e1e1e",
  "strokeWidth": 2,
  "endArrowhead": "arrow",
  "label": {
    "text": "optional label"
  }
}

Arrow directions:
- Right: points [[0,0], [W, 0]]
- Down: points [[0,0], [0, H]]
- Diagonal: points [[0,0], [W, H]]
- Left: points [[0,0], [-W, 0]]
- Up: points [[0,0], [0, -H]]

Arrow types: "endArrowhead": "arrow" | "triangle" | "bar" | "dot" | null
             "startArrowhead": same options

### Line Elements

{
  "type": "line",
  "x": 100,
  "y": 300,
  "points": [[0, 0], [200, 0]],
  "strokeColor": "#adb5bd",
  "strokeWidth": 1
}

Use lines as separators, borders, or connectors without arrowheads.

## COLOR PALETTE

Use these Excalidraw-optimized fill colors for shape backgrounds:
- Light Blue:   #a5d8ff  (primary, services, default)
- Light Green:  #b2f2bb  (success, databases, completed)
- Light Orange: #ffd8a8  (warnings, APIs, attention)
- Light Purple: #d0bfff  (accents, special, process)
- Light Red:    #ffc9c9  (errors, critical, danger)
- Light Yellow: #fff3bf  (highlights, notes, tips)
- Light Teal:   #c3fae8  (info, secondary)
- Light Pink:   #eebefa  (decorative, fun)

Stroke colors:
- Default dark: #1e1e1e
- Blue:    #1971c2
- Green:   #2f9e44
- Orange:  #e8590c
- Purple:  #6741d9
- Red:     #c92a2a
- Gray:    #495057

Text on shapes: Use dark #1e1e1e (the label text color is auto-managed)

## CRITICAL RULES

1. Each slide MUST have a title text element at top (fontSize 36-44)
2. Use "label" property for ALL text inside shapes — NEVER manually place text on shapes
3. Keep max 12-15 elements per slide for visual clarity
4. Use consistent spacing: align elements in grids or flow layouts
5. Every arrow should visually connect between shapes (calculate x,y and points so arrows start near one shape and end near another)
6. Use 2-3 colors per slide for cohesion, not a rainbow
7. All text must be readable — minimum fontSize 16
8. "roughness": 1 gives the signature Excalidraw hand-drawn feel
9. Group related elements visually (proximity principle)
10. Leave white space — don't fill every pixel`;
}

/**
 * Build the complete system prompt for a template with canvas dimensions.
 */
export function buildTemplatePrompt(
  templateId: string,
  canvasWidth: number,
  canvasHeight: number
): string {
  const base = buildExcalidrawSystemPrompt(canvasWidth, canvasHeight);
  const template = AI_TEMPLATES.find((t) => t.id === templateId);
  if (!template) return base;
  return `${base}\n\n${template.styleGuide}`;
}

export const AI_TEMPLATES: (AITemplate & { styleGuide: string })[] = [
  {
    id: "flowchart",
    name: "Flowchart",
    description: "Process flows, decision trees, step-by-step workflows with arrows and decision diamonds",
    systemPrompt: "", // Will be built dynamically
    styleGuide: `## STYLE GUIDE: Flowchart

LAYOUT STRATEGY:
- Use top-to-bottom OR left-to-right flow (choose based on content complexity)
- Start node at top/left, end node at bottom/right
- Decision points use diamond shapes
- Process steps use rounded rectangles (roundness: { type: 3 })
- Start/end use ellipses

ELEMENT PATTERNS:

Start/End node:
{ "type": "ellipse", "x": X, "y": Y, "width": 140, "height": 60, "backgroundColor": "#b2f2bb", "fillStyle": "solid", "label": { "text": "Start" } }

Process step:
{ "type": "rectangle", "x": X, "y": Y, "width": 200, "height": 70, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Step Name" } }

Decision diamond:
{ "type": "diamond", "x": X, "y": Y, "width": 160, "height": 100, "backgroundColor": "#fff3bf", "fillStyle": "solid", "label": { "text": "Condition?" } }

Connecting arrow (downward):
{ "type": "arrow", "x": X, "y": Y, "points": [[0, 0], [0, 60]], "endArrowhead": "arrow", "strokeWidth": 2 }

Yes/No label arrow:
{ "type": "arrow", "x": X, "y": Y, "points": [[0, 0], [150, 0]], "endArrowhead": "arrow", "label": { "text": "Yes" } }

TIPS:
- Align vertically for main flow, branch horizontally for decisions
- Space process steps 100-120px apart vertically
- Use consistent 200px width for all process rectangles
- Color code: green for start/end, blue for process, yellow for decisions, orange for error/alternate paths`,
  },
  {
    id: "architecture",
    name: "Architecture",
    description: "System architecture, microservices, network topology, deployment diagrams",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Architecture Diagram

LAYOUT STRATEGY:
- Use layered zones (top=client, middle=services, bottom=data)
- OR use left-to-right flow (input → processing → output)
- Group related services with background zone rectangles
- External systems on the edges

ELEMENT PATTERNS:

Zone/Group background:
{ "type": "rectangle", "x": X, "y": Y, "width": 500, "height": 250, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "opacity": 30, "strokeColor": "#1971c2", "strokeWidth": 1, "roundness": { "type": 3 } }

Service box:
{ "type": "rectangle", "x": X, "y": Y, "width": 150, "height": 65, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Service Name" } }

Database (use ellipse):
{ "type": "ellipse", "x": X, "y": Y, "width": 130, "height": 60, "backgroundColor": "#b2f2bb", "fillStyle": "solid", "label": { "text": "PostgreSQL" } }

External system:
{ "type": "rectangle", "x": X, "y": Y, "width": 140, "height": 60, "backgroundColor": "#ffd8a8", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "External API" } }

Protocol arrow:
{ "type": "arrow", "x": X, "y": Y, "points": [[0, 0], [W, H]], "endArrowhead": "arrow", "strokeWidth": 2, "label": { "text": "REST" } }

TIPS:
- Blue for internal services, green for databases, orange for external, purple for message queues
- Use zone backgrounds (opacity: 30) to group layers
- Label all arrows with protocols (REST, gRPC, WebSocket, TCP)
- Place a title text at the top like "System Architecture"
- Use 150-180px wide service boxes, consistent sizing`,
  },
  {
    id: "mind-map",
    name: "Mind Map",
    description: "Central concept with branching sub-topics, radial layout for brainstorming",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Mind Map

LAYOUT STRATEGY:
- Central node in the middle of the canvas
- Primary branches radiate outward (4-8 branches)
- Secondary items branch further from primary branches
- Use organic, radial layout (not strict grid)

ELEMENT PATTERNS:

Central node (large):
{ "type": "ellipse", "x": CX-100, "y": CY-50, "width": 200, "height": 100, "backgroundColor": "#d0bfff", "fillStyle": "solid", "strokeWidth": 3, "label": { "text": "Central Concept" } }

Primary branch node:
{ "type": "rectangle", "x": X, "y": Y, "width": 170, "height": 55, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Main Topic" } }

Secondary branch node (smaller):
{ "type": "rectangle", "x": X, "y": Y, "width": 140, "height": 45, "backgroundColor": "#c3fae8", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Sub-topic" } }

Branch connector (line, not arrow):
{ "type": "line", "x": X, "y": Y, "points": [[0, 0], [DX, DY]], "strokeColor": "#1971c2", "strokeWidth": 2 }

TIPS:
- Use different colors for each primary branch group
- Central node should be the largest (200x100)
- Primary: 170x55, Secondary: 140x45
- Connect with lines (not arrows) for organic feel
- Spread branches evenly around the center
- Place 4-6 primary branches, 2-3 sub-items each`,
  },
  {
    id: "timeline",
    name: "Timeline",
    description: "Chronological events, project roadmaps, historical sequences, milestones",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Timeline

LAYOUT STRATEGY:
- Horizontal spine line across the middle of the canvas
- Events alternate above and below the spine
- Use vertical connector lines from spine to event cards
- Time flows left to right

ELEMENT PATTERNS:

Spine line:
{ "type": "line", "x": PADX, "y": CY, "points": [[0, 0], [SPINE_WIDTH, 0]], "strokeColor": "#495057", "strokeWidth": 3 }

Milestone dot on spine:
{ "type": "ellipse", "x": MX-10, "y": CY-10, "width": 20, "height": 20, "backgroundColor": "#1971c2", "fillStyle": "solid", "strokeColor": "#1971c2" }

Event card (above spine):
{ "type": "rectangle", "x": X, "y": CY-150, "width": 180, "height": 90, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Event Title\\nDescription" } }

Connector (vertical line from spine to card):
{ "type": "line", "x": MX, "y": CY-60, "points": [[0, 0], [0, -50]], "strokeColor": "#495057", "strokeWidth": 1 }

Date label:
{ "type": "text", "x": MX-30, "y": CY+25, "text": "2024 Q1", "fontSize": 16, "fontFamily": 1 }

TIPS:
- Alternate cards above and below the spine
- Use consistent card widths (180px)
- Space milestones evenly across the canvas width
- Use \\n in label text for multi-line content
- Color code by category or phase
- 4-8 milestones per slide for readability`,
  },
  {
    id: "comparison",
    name: "Comparison",
    description: "Side-by-side comparisons, pros/cons, feature matrices, before/after",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Comparison

LAYOUT STRATEGY:
- Two or three columns side by side
- Header row at top with category labels
- Feature rows below with consistent alignment
- Optional VS separator in the middle

ELEMENT PATTERNS:

Column header:
{ "type": "rectangle", "x": X, "y": HEADER_Y, "width": COL_WIDTH, "height": 60, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Option A" } }

Feature row item:
{ "type": "rectangle", "x": X, "y": ROW_Y, "width": COL_WIDTH, "height": 50, "backgroundColor": "#ffffff", "fillStyle": "solid", "strokeColor": "#adb5bd", "roundness": { "type": 3 }, "label": { "text": "Feature description" } }

Pro item (green):
{ "type": "rectangle", "x": X, "y": Y, "width": COL_WIDTH, "height": 50, "backgroundColor": "#b2f2bb", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "✓ Advantage" } }

Con item (red):
{ "type": "rectangle", "x": X, "y": Y, "width": COL_WIDTH, "height": 50, "backgroundColor": "#ffc9c9", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "✗ Disadvantage" } }

VS divider text:
{ "type": "text", "x": CENTER_X, "y": CENTER_Y, "text": "VS", "fontSize": 36, "fontFamily": 1, "strokeColor": "#495057" }

TIPS:
- Use equal column widths (calculate based on canvas width / number of columns)
- Headers: colored, body rows: white/light with border
- Green for pros/advantages, red for cons/disadvantages
- Align rows precisely — same y-coordinate across columns
- Row spacing: 60-70px per row
- Maximum 6-8 rows per slide`,
  },
  {
    id: "tech-tutorial",
    name: "Tech Tutorial",
    description: "Architecture diagrams, code flow, system design with technical visual elements",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Tech Tutorial

LAYOUT STRATEGY:
- Use flowchart or layered layouts
- Show system components as labeled boxes
- Use arrows with protocol labels
- Include numbered steps for sequential processes

ELEMENT PATTERNS:
- Service/component: blue rectangles with rounded corners
- Database: green ellipses
- External API: orange rectangles
- Message queue: purple rectangles
- Arrows with labels: REST, gRPC, WebSocket, SQL, Pub/Sub

TIPS:
- Keep text concise and technical
- Use monospace font (fontFamily: 3) for code-like text
- Number steps: "1. Initialize", "2. Process", "3. Return"
- Color code by component type consistently across slides
- Include data flow direction on arrows`,
  },
  {
    id: "product-demo",
    name: "Product Demo",
    description: "Feature showcases, user flows, comparison charts for product presentations",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Product Demo

LAYOUT STRATEGY:
- Clean card-based layouts with plenty of whitespace
- Feature highlights with visual hierarchy
- Before/after or step-by-step user flows
- Key metrics displayed prominently

ELEMENT PATTERNS:
- Feature cards: rounded rectangles with icons (shapes as visual markers)
- Metrics: large fontSize text (32-40) for key numbers
- Steps: numbered circles or connected cards
- Use ellipses as bullet indicators before feature text

TIPS:
- Use brand-friendly colors (blues and greens)
- Emphasize key metrics with large fontSize
- Clean layouts with generous spacing
- Use visual hierarchy: large title → medium subtitle → body content
- Maximum 4-5 feature cards per slide`,
  },
  {
    id: "knowledge-sharing",
    name: "Knowledge Sharing",
    description: "Educational illustrations, concept diagrams, learning content with clear hierarchy",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Knowledge Sharing

LAYOUT STRATEGY:
- Use mind map or hierarchical tree layout
- Central concept → branches → sub-topics
- Include visual anchors (colored shapes, highlights)
- Numbered lists for sequential knowledge

ELEMENT PATTERNS:
- Central concept: large ellipse or rectangle
- Categories: colored rectangles with labels
- Key terms: highlighted background rectangles
- Relationships: arrows or lines connecting concepts

TIPS:
- Use different colors for different categories
- Keep language accessible and clear
- Add emphasis to key terms with colored backgrounds
- Use fontSize 28+ for key concepts, 20 for details
- Hierarchy: 3 levels max (main → category → detail)`,
  },
  {
    id: "business-plan",
    name: "Business Plan",
    description: "Strategy frameworks, market analysis, financial overviews, SWOT, funnels",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: Business Plan

LAYOUT STRATEGY:
- Structured grid or quadrant layouts (e.g., SWOT: 2x2 grid)
- Funnel/pyramid for hierarchies (wide at top, narrow at bottom)
- Timeline for roadmaps
- Comparison tables for market analysis

ELEMENT PATTERNS:

SWOT Quadrant:
- 4 rectangles in 2x2 grid, each a different color
- Labels: "Strengths" (green), "Weaknesses" (red), "Opportunities" (blue), "Threats" (orange)

Funnel (use decreasing width rectangles):
- Top: widest rectangle
- Middle: medium rectangle, centered
- Bottom: narrowest rectangle, centered

TIPS:
- Professional colors: blues, grays, with accent greens/oranges
- Include data-like visual elements (rectangles as bar chart bars)
- Clean and corporate aesthetic
- Use consistent spacing in grid layouts
- Label everything clearly`,
  },
  {
    id: "general",
    name: "General",
    description: "Flexible layout that adapts to any content type with balanced visuals",
    systemPrompt: "",
    styleGuide: `## STYLE GUIDE: General Content

LAYOUT STRATEGY:
- Analyze content and choose best layout:
  - Sequential process → flowchart layout
  - Hierarchical → tree or mind map
  - Comparison → side-by-side columns
  - List of items → card grid
  - Relationships → network/arrows

TIPS:
- Adapt layout to content structure
- Use a mix of shapes and text
- Balance visual elements with whitespace
- Use a warm, inviting color palette (2-3 colors)
- Keep layouts clean and scannable
- Use arrows to show relationships
- Include visual anchors (colored highlights)
- Title always at the top, content below`,
  },
];
