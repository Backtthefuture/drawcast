import type { AITemplate } from "@/types";

type Orientation = "portrait" | "landscape" | "square";

function getOrientation(w: number, h: number): Orientation {
  if (h > w * 1.1) return "portrait";
  if (w > h * 1.1) return "landscape";
  return "square";
}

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
  const contentW = maxX - padX;
  const contentH = maxY - padY - 80; // subtract title area
  const orientation = getOrientation(canvasWidth, canvasHeight);
  const centerX = Math.round(canvasWidth / 2);
  const centerY = Math.round(canvasHeight / 2);

  const orientationGuidance =
    orientation === "portrait"
      ? `## CANVAS ORIENTATION: PORTRAIT (tall)

This canvas is TALLER than it is wide. You MUST optimize layout for vertical space.

CRITICAL PORTRAIT RULES:
- ALWAYS prefer TOP-TO-BOTTOM vertical flow over left-to-right
- Stack elements vertically with generous vertical spacing (80-120px between groups)
- Use the FULL canvas height — spread content from y:${padY + 80} down to y:${maxY}
- Limit to 1-2 columns maximum. Do NOT create 3+ columns — they will be too narrow
- Center content horizontally around x:${centerX}
- Usable content width is only ${contentW}px — keep elements within this
- Usable content height is ${contentH}px — take advantage of this tall space
- For timelines: use a VERTICAL spine (top to bottom), NOT horizontal
- For comparisons: stack options VERTICALLY (Option A on top, Option B below) instead of side-by-side
- For flowcharts: use a single vertical column, branch left/right only for decisions
- For mind maps: place central node at vertical center, spread branches mostly up and down
- Element widths should be ${Math.min(contentW - 100, 600)}px or less`
      : orientation === "square"
        ? `## CANVAS ORIENTATION: SQUARE

This canvas is roughly square. Optimize for balanced, centered layouts.

CRITICAL SQUARE RULES:
- Use CENTERED or RADIAL layouts — content radiating from the middle
- The center point is approximately (${centerX}, ${centerY})
- Mind maps and radial layouts work perfectly — even spread in all directions
- 2x2 quadrant grids are ideal (e.g., SWOT analysis)
- For flowcharts: top-to-bottom works well, or a compact grid flow
- For timelines: either horizontal or vertical works, choose based on item count
- For comparisons: 2 columns side by side work well
- Balance horizontal and vertical spacing equally
- Usable content area: ${contentW}x${contentH}px`
        : `## CANVAS ORIENTATION: LANDSCAPE (wide)

This canvas is WIDER than it is tall. Optimize for horizontal space.

CRITICAL LANDSCAPE RULES:
- Prefer LEFT-TO-RIGHT horizontal flow
- Use 2-3 columns for content organization
- Horizontal timelines across the canvas width work well
- Side-by-side comparisons are effective
- Center content vertically around y:${centerY}
- Usable content area: ${contentW}x${contentH}px
- Take advantage of the full width for spreading elements horizontally`;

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
- Canvas center: (${centerX}, ${centerY})

${orientationGuidance}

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
10. Leave white space — don't fill every pixel
11. ALWAYS respect the canvas orientation — adapt your layout strategy to ${orientation.toUpperCase()} format`;
}

/**
 * Build an orientation-aware style guide by picking the right variant.
 */
function buildOrientedStyleGuide(
  templateId: string,
  orientation: Orientation,
  canvasWidth: number,
  canvasHeight: number
): string {
  const padX = 60;
  const padY = 60;
  const maxX = canvasWidth - padX;
  const maxY = canvasHeight - padY;
  const contentW = maxX - padX;
  const centerX = Math.round(canvasWidth / 2);
  const centerY = Math.round(canvasHeight / 2);

  // Compute recommended dimensions based on orientation
  const boxW = orientation === "portrait" ? Math.min(contentW - 80, 500) : 200;
  const colCount = orientation === "portrait" ? 1 : orientation === "square" ? 2 : 3;

  switch (templateId) {
    case "flowchart":
      return buildFlowchartGuide(orientation, boxW, centerX, padX, padY, maxX, maxY);
    case "architecture":
      return buildArchitectureGuide(orientation, centerX, padX, padY, maxX, maxY, contentW);
    case "mind-map":
      return buildMindMapGuide(orientation, centerX, centerY);
    case "timeline":
      return buildTimelineGuide(orientation, centerX, centerY, padX, padY, maxX, maxY, contentW);
    case "comparison":
      return buildComparisonGuide(orientation, centerX, padX, padY, maxX, maxY, contentW, colCount);
    case "tech-tutorial":
      return buildTechTutorialGuide(orientation, boxW);
    case "product-demo":
      return buildProductDemoGuide(orientation, contentW);
    case "knowledge-sharing":
      return buildKnowledgeSharingGuide(orientation);
    case "business-plan":
      return buildBusinessPlanGuide(orientation, centerX, centerY, padX, padY, maxX, maxY, contentW);
    case "general":
      return buildGeneralGuide(orientation);
    default:
      return "";
  }
}

function buildFlowchartGuide(
  orientation: Orientation, boxW: number, centerX: number,
  padX: number, padY: number, maxX: number, maxY: number
): string {
  const base = `## STYLE GUIDE: Flowchart

ELEMENT PATTERNS:

Start/End node:
{ "type": "ellipse", "x": X, "y": Y, "width": 140, "height": 60, "backgroundColor": "#b2f2bb", "fillStyle": "solid", "label": { "text": "Start" } }

Process step:
{ "type": "rectangle", "x": X, "y": Y, "width": ${boxW}, "height": 70, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Step Name" } }

Decision diamond:
{ "type": "diamond", "x": X, "y": Y, "width": 160, "height": 100, "backgroundColor": "#fff3bf", "fillStyle": "solid", "label": { "text": "Condition?" } }

Color code: green for start/end, blue for process, yellow for decisions, orange for error/alternate paths
`;

  if (orientation === "portrait") {
    return base + `
LAYOUT STRATEGY (PORTRAIT — vertical flow):
- Use STRICTLY TOP-TO-BOTTOM vertical flow
- Center all process boxes horizontally at x:${centerX - boxW / 2}
- Start node at top (y:${padY + 80}), end node near bottom (y:${maxY - 80})
- Main flow goes straight down, one element per row
- Space process steps 110-130px apart vertically
- Decision branches go LEFT or RIGHT briefly, then rejoin the vertical main flow
- Downward connecting arrows between each step
- Use the full vertical space from y:${padY + 80} to y:${maxY}

Connecting arrow (downward, main flow):
{ "type": "arrow", "x": ${centerX}, "y": Y, "points": [[0, 0], [0, 80]], "endArrowhead": "arrow", "strokeWidth": 2 }

Decision branch (horizontal):
{ "type": "arrow", "x": X, "y": Y, "points": [[0, 0], [200, 0]], "endArrowhead": "arrow", "label": { "text": "Yes" } }`;
  }

  if (orientation === "square") {
    return base + `
LAYOUT STRATEGY (SQUARE — compact flow):
- Use top-to-bottom flow as primary, with horizontal decision branches
- Center the main flow column around x:${centerX}
- Compact spacing: 90-110px between steps
- Decision branches extend left/right then rejoin below`;
  }

  return base + `
LAYOUT STRATEGY (LANDSCAPE — horizontal or vertical):
- Use top-to-bottom OR left-to-right flow (choose based on content complexity)
- Start node at top/left, end node at bottom/right
- Align vertically for main flow, branch horizontally for decisions
- Space process steps 100-120px apart vertically
- Use consistent ${boxW}px width for all process rectangles

Connecting arrow (downward):
{ "type": "arrow", "x": X, "y": Y, "points": [[0, 0], [0, 60]], "endArrowhead": "arrow", "strokeWidth": 2 }

Yes/No label arrow:
{ "type": "arrow", "x": X, "y": Y, "points": [[0, 0], [150, 0]], "endArrowhead": "arrow", "label": { "text": "Yes" } }`;
}

function buildArchitectureGuide(
  orientation: Orientation, centerX: number,
  padX: number, padY: number, maxX: number, maxY: number, contentW: number
): string {
  const base = `## STYLE GUIDE: Architecture Diagram

ELEMENT PATTERNS:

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
- Label all arrows with protocols (REST, gRPC, WebSocket, TCP)
`;

  if (orientation === "portrait") {
    const zoneW = Math.min(contentW - 40, 600);
    return base + `
LAYOUT STRATEGY (PORTRAIT — vertical layers):
- Stack architecture layers TOP-TO-BOTTOM: Client → API Gateway → Services → Data
- Each layer is a horizontal zone rectangle spanning most of the width
- Zone width: ${zoneW}px, centered at x:${centerX - zoneW / 2}
- Place 1-2 service boxes per row within each zone
- Vertical spacing between layers: 120-160px
- Use the full height from y:${padY + 80} to y:${maxY}
- Downward arrows between layers

Zone/Group background:
{ "type": "rectangle", "x": ${padX + 20}, "y": Y, "width": ${zoneW}, "height": 180, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "opacity": 30, "strokeColor": "#1971c2", "strokeWidth": 1, "roundness": { "type": 3 } }`;
  }

  return base + `
LAYOUT STRATEGY (${orientation === "square" ? "SQUARE" : "LANDSCAPE"}):
- Use layered zones (top=client, middle=services, bottom=data)
- OR use left-to-right flow (input → processing → output)
- Group related services with background zone rectangles
- External systems on the edges

Zone/Group background:
{ "type": "rectangle", "x": X, "y": Y, "width": 500, "height": 250, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "opacity": 30, "strokeColor": "#1971c2", "strokeWidth": 1, "roundness": { "type": 3 } }
- Use zone backgrounds (opacity: 30) to group layers
- Use 150-180px wide service boxes, consistent sizing`;
}

function buildMindMapGuide(
  orientation: Orientation, centerX: number, centerY: number
): string {
  const base = `## STYLE GUIDE: Mind Map

ELEMENT PATTERNS:

Central node (large):
{ "type": "ellipse", "x": ${centerX - 100}, "y": ${centerY - 50}, "width": 200, "height": 100, "backgroundColor": "#d0bfff", "fillStyle": "solid", "strokeWidth": 3, "label": { "text": "Central Concept" } }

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
- Place 4-6 primary branches, 2-3 sub-items each
`;

  if (orientation === "portrait") {
    return base + `
LAYOUT STRATEGY (PORTRAIT — vertical spread):
- Place central node at canvas center: (${centerX - 100}, ${centerY - 50})
- Spread branches primarily ABOVE and BELOW the center (vertical emphasis)
- Place 2-3 branches above center and 2-3 branches below center
- Secondary branches extend left/right from primary branches
- Take advantage of the tall canvas — use generous vertical spacing (150-200px between branch levels)
- Keep branches within the horizontal bounds — avoid going off-canvas`;
  }

  if (orientation === "square") {
    return base + `
LAYOUT STRATEGY (SQUARE — even radial):
- Place central node at canvas center: (${centerX - 100}, ${centerY - 50})
- Spread branches evenly in all directions (radial layout)
- Equal spacing in all directions: up, down, left, right, and diagonals`;
  }

  return base + `
LAYOUT STRATEGY (LANDSCAPE — horizontal spread):
- Place central node at canvas center: (${centerX - 100}, ${centerY - 50})
- Spread branches primarily LEFT and RIGHT (horizontal emphasis)
- Place 2-3 branches to the left and 2-3 to the right
- Secondary branches extend above/below from primary branches`;
}

function buildTimelineGuide(
  orientation: Orientation, centerX: number, centerY: number,
  padX: number, padY: number, maxX: number, maxY: number, contentW: number
): string {
  if (orientation === "portrait") {
    const spineX = centerX;
    return `## STYLE GUIDE: Timeline

LAYOUT STRATEGY (PORTRAIT — VERTICAL timeline):
- Use a VERTICAL spine line down the center of the canvas
- Time flows TOP to BOTTOM (earliest at top, latest at bottom)
- Events alternate LEFT and RIGHT of the spine
- Spine runs from y:${padY + 80} to y:${maxY}

ELEMENT PATTERNS:

Vertical spine line:
{ "type": "line", "x": ${spineX}, "y": ${padY + 80}, "points": [[0, 0], [0, ${maxY - padY - 80}]], "strokeColor": "#495057", "strokeWidth": 3 }

Milestone dot on spine:
{ "type": "ellipse", "x": ${spineX - 10}, "y": MY-10, "width": 20, "height": 20, "backgroundColor": "#1971c2", "fillStyle": "solid", "strokeColor": "#1971c2" }

Event card (left of spine):
{ "type": "rectangle", "x": ${padX + 20}, "y": Y, "width": ${Math.round(contentW / 2 - 60)}, "height": 90, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Event Title\\nDescription" } }

Event card (right of spine):
{ "type": "rectangle", "x": ${spineX + 40}, "y": Y, "width": ${Math.round(contentW / 2 - 60)}, "height": 90, "backgroundColor": "#b2f2bb", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Event Title\\nDescription" } }

Horizontal connector (from spine to card):
{ "type": "line", "x": ${spineX}, "y": MY, "points": [[0, 0], [-60, 0]], "strokeColor": "#495057", "strokeWidth": 1 }

Date label:
{ "type": "text", "x": ${spineX + 15}, "y": MY-8, "text": "2024 Q1", "fontSize": 16, "fontFamily": 1 }

TIPS:
- Alternate cards left and right of the vertical spine
- Space milestones 150-200px apart vertically
- Use the full height from top to bottom
- Color code by category or phase
- 4-8 milestones per slide for readability`;
  }

  const base = `## STYLE GUIDE: Timeline

LAYOUT STRATEGY (${orientation === "square" ? "SQUARE" : "LANDSCAPE"} — horizontal timeline):
- Horizontal spine line across the middle of the canvas
- Events alternate above and below the spine
- Use vertical connector lines from spine to event cards
- Time flows left to right

ELEMENT PATTERNS:

Spine line:
{ "type": "line", "x": ${padX}, "y": ${centerY}, "points": [[0, 0], [${maxX - padX}, 0]], "strokeColor": "#495057", "strokeWidth": 3 }

Milestone dot on spine:
{ "type": "ellipse", "x": MX-10, "y": ${centerY}-10, "width": 20, "height": 20, "backgroundColor": "#1971c2", "fillStyle": "solid", "strokeColor": "#1971c2" }

Event card (above spine):
{ "type": "rectangle", "x": X, "y": ${centerY}-150, "width": 180, "height": 90, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Event Title\\nDescription" } }

Connector (vertical line from spine to card):
{ "type": "line", "x": MX, "y": ${centerY}-60, "points": [[0, 0], [0, -50]], "strokeColor": "#495057", "strokeWidth": 1 }

Date label:
{ "type": "text", "x": MX-30, "y": ${centerY}+25, "text": "2024 Q1", "fontSize": 16, "fontFamily": 1 }

TIPS:
- Alternate cards above and below the spine
- Use consistent card widths (180px)
- Space milestones evenly across the canvas width
- Color code by category or phase
- 4-8 milestones per slide for readability`;

  return base;
}

function buildComparisonGuide(
  orientation: Orientation, centerX: number,
  padX: number, padY: number, maxX: number, maxY: number,
  contentW: number, colCount: number
): string {
  if (orientation === "portrait") {
    const cardW = Math.min(contentW - 40, 600);
    return `## STYLE GUIDE: Comparison

LAYOUT STRATEGY (PORTRAIT — vertical stacking):
- Stack comparison options VERTICALLY (one below the other), NOT side-by-side
- Each option gets a full-width section with header + feature rows
- Place a "VS" divider text between sections
- Use the full vertical space

ELEMENT PATTERNS:

Section header (full width):
{ "type": "rectangle", "x": ${padX + 20}, "y": Y, "width": ${cardW}, "height": 60, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Option A" } }

Feature row (full width):
{ "type": "rectangle", "x": ${padX + 20}, "y": Y, "width": ${cardW}, "height": 50, "backgroundColor": "#ffffff", "fillStyle": "solid", "strokeColor": "#adb5bd", "roundness": { "type": 3 }, "label": { "text": "Feature description" } }

Pro item (green):
{ "type": "rectangle", "x": ${padX + 20}, "y": Y, "width": ${cardW}, "height": 50, "backgroundColor": "#b2f2bb", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "✓ Advantage" } }

Con item (red):
{ "type": "rectangle", "x": ${padX + 20}, "y": Y, "width": ${cardW}, "height": 50, "backgroundColor": "#ffc9c9", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "✗ Disadvantage" } }

VS divider text:
{ "type": "text", "x": ${centerX - 20}, "y": VS_Y, "text": "VS", "fontSize": 36, "fontFamily": 1, "strokeColor": "#495057" }

TIPS:
- Option A section: y ${padY + 80} to roughly y ${Math.round(maxY * 0.45)}
- VS text in the middle
- Option B section: from below VS to y ${maxY}
- Green for pros/advantages, red for cons/disadvantages
- Row spacing: 60-70px per row
- Maximum 5-6 rows per option`;
  }

  const colW = Math.round((contentW - 40) / colCount);
  return `## STYLE GUIDE: Comparison

LAYOUT STRATEGY (${orientation === "square" ? "SQUARE" : "LANDSCAPE"} — columns):
- ${colCount} columns side by side
- Header row at top with category labels
- Feature rows below with consistent alignment
- Optional VS separator in the middle

ELEMENT PATTERNS:

Column header:
{ "type": "rectangle", "x": X, "y": HEADER_Y, "width": ${colW}, "height": 60, "backgroundColor": "#a5d8ff", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "Option A" } }

Feature row item:
{ "type": "rectangle", "x": X, "y": ROW_Y, "width": ${colW}, "height": 50, "backgroundColor": "#ffffff", "fillStyle": "solid", "strokeColor": "#adb5bd", "roundness": { "type": 3 }, "label": { "text": "Feature description" } }

Pro item (green):
{ "type": "rectangle", "x": X, "y": Y, "width": ${colW}, "height": 50, "backgroundColor": "#b2f2bb", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "✓ Advantage" } }

Con item (red):
{ "type": "rectangle", "x": X, "y": Y, "width": ${colW}, "height": 50, "backgroundColor": "#ffc9c9", "fillStyle": "solid", "roundness": { "type": 3 }, "label": { "text": "✗ Disadvantage" } }

VS divider text:
{ "type": "text", "x": ${centerX}, "y": CENTER_Y, "text": "VS", "fontSize": 36, "fontFamily": 1, "strokeColor": "#495057" }

TIPS:
- Use equal column widths (${colW}px)
- Headers: colored, body rows: white/light with border
- Green for pros/advantages, red for cons/disadvantages
- Align rows precisely — same y-coordinate across columns
- Row spacing: 60-70px per row
- Maximum 6-8 rows per slide`;
}

function buildTechTutorialGuide(orientation: Orientation, boxW: number): string {
  const base = `## STYLE GUIDE: Tech Tutorial

ELEMENT PATTERNS:
- Service/component: blue rectangles (width: ${boxW}px) with rounded corners
- Database: green ellipses
- External API: orange rectangles
- Message queue: purple rectangles
- Arrows with labels: REST, gRPC, WebSocket, SQL, Pub/Sub

TIPS:
- Keep text concise and technical
- Use monospace font (fontFamily: 3) for code-like text
- Number steps: "1. Initialize", "2. Process", "3. Return"
- Color code by component type consistently across slides
- Include data flow direction on arrows
`;

  if (orientation === "portrait") {
    return base + `
LAYOUT STRATEGY (PORTRAIT):
- Stack components and steps VERTICALLY (top to bottom)
- Use numbered steps flowing downward
- Each step/component gets its own row, centered horizontally
- Arrows point downward between steps
- 1-2 components per row maximum`;
  }

  return base + `
LAYOUT STRATEGY (${orientation === "square" ? "SQUARE" : "LANDSCAPE"}):
- Use flowchart or layered layouts
- Show system components as labeled boxes
- Use arrows with protocol labels
- Include numbered steps for sequential processes`;
}

function buildProductDemoGuide(orientation: Orientation, contentW: number): string {
  const base = `## STYLE GUIDE: Product Demo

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
`;

  if (orientation === "portrait") {
    return base + `
LAYOUT STRATEGY (PORTRAIT):
- Stack feature cards VERTICALLY, one per row
- Each card spans most of the width (${Math.min(contentW - 80, 500)}px)
- Generous vertical spacing (100-120px) between cards
- Metrics at the top, features listed below
- Maximum 3-4 feature cards per slide (use the vertical space for breathing room)
- Step-by-step user flows go top to bottom`;
  }

  return base + `
LAYOUT STRATEGY (${orientation === "square" ? "SQUARE" : "LANDSCAPE"}):
- Clean card-based layouts with plenty of whitespace
- Feature highlights with visual hierarchy
- Before/after or step-by-step user flows
- Key metrics displayed prominently
- Maximum 4-5 feature cards per slide`;
}

function buildKnowledgeSharingGuide(orientation: Orientation): string {
  const base = `## STYLE GUIDE: Knowledge Sharing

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
- Hierarchy: 3 levels max (main → category → detail)
`;

  if (orientation === "portrait") {
    return base + `
LAYOUT STRATEGY (PORTRAIT):
- Use vertical tree/hierarchy layout: main concept at top, details flowing downward
- Each level of hierarchy gets its own horizontal band
- Categories stacked vertically with sub-items indented below
- Numbered lists flow naturally top to bottom
- Use the full height for deep hierarchies`;
  }

  return base + `
LAYOUT STRATEGY (${orientation === "square" ? "SQUARE" : "LANDSCAPE"}):
- Use mind map or hierarchical tree layout
- Central concept → branches → sub-topics
- Include visual anchors (colored shapes, highlights)
- Numbered lists for sequential knowledge`;
}

function buildBusinessPlanGuide(
  orientation: Orientation, centerX: number, centerY: number,
  padX: number, padY: number, maxX: number, maxY: number, contentW: number
): string {
  if (orientation === "portrait") {
    const quadW = Math.round((contentW - 60) / 2);
    const quadH = Math.round((maxY - padY - 120) / 2);
    return `## STYLE GUIDE: Business Plan

LAYOUT STRATEGY (PORTRAIT — vertical emphasis):
- SWOT: 2x2 grid works, but each quadrant is taller than wide (${quadW}x${quadH}px)
- Funnel: perfect for portrait — wide at top, narrow at bottom, using full height
- Roadmap: use vertical timeline (top to bottom)
- Market analysis: stack comparison sections vertically

ELEMENT PATTERNS:

SWOT Quadrant (portrait-optimized):
- Top-left (${padX + 20}, ${padY + 80}): width ${quadW}, height ${quadH} — Strengths (green)
- Top-right (${padX + 40 + quadW}, ${padY + 80}): width ${quadW}, height ${quadH} — Weaknesses (red)
- Bottom-left (${padX + 20}, ${padY + 100 + quadH}): width ${quadW}, height ${quadH} — Opportunities (blue)
- Bottom-right (${padX + 40 + quadW}, ${padY + 100 + quadH}): width ${quadW}, height ${quadH} — Threats (orange)

Funnel (use decreasing width rectangles, centered):
- Top: widest rectangle (${Math.min(contentW - 40, 600)}px), centered
- Middle: medium rectangle, centered
- Bottom: narrowest rectangle, centered
- Stack them vertically with generous spacing

TIPS:
- Professional colors: blues, grays, with accent greens/oranges
- Clean and corporate aesthetic
- Use consistent spacing in grid layouts
- Label everything clearly`;
  }

  return `## STYLE GUIDE: Business Plan

LAYOUT STRATEGY (${orientation === "square" ? "SQUARE" : "LANDSCAPE"}):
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
- Label everything clearly`;
}

function buildGeneralGuide(orientation: Orientation): string {
  if (orientation === "portrait") {
    return `## STYLE GUIDE: General Content

LAYOUT STRATEGY (PORTRAIT — vertical-first):
- Analyze content and choose best vertical layout:
  - Sequential process → vertical flowchart (top to bottom)
  - Hierarchical → vertical tree layout
  - Comparison → stacked sections (one below another)
  - List of items → vertical card list
  - Relationships → vertical network with arrows
- ALWAYS prioritize top-to-bottom flow
- Stack elements vertically, avoid multi-column layouts
- Use generous vertical spacing between sections

TIPS:
- Adapt layout to content structure, but always vertical-first
- Use a mix of shapes and text
- Balance visual elements with whitespace
- Use a warm, inviting color palette (2-3 colors)
- Title always at the top, content flows downward`;
  }

  if (orientation === "square") {
    return `## STYLE GUIDE: General Content

LAYOUT STRATEGY (SQUARE — balanced):
- Analyze content and choose best balanced layout:
  - Sequential process → compact flowchart
  - Hierarchical → centered tree or mind map
  - Comparison → 2-column side-by-side
  - List of items → 2x2 or 2x3 card grid
  - Relationships → radial network

TIPS:
- Adapt layout to content structure
- Use balanced spacing in all directions
- 2x2 grids work perfectly for square canvases
- Title always at the top, content below`;
  }

  return `## STYLE GUIDE: General Content

LAYOUT STRATEGY (LANDSCAPE — horizontal):
- Analyze content and choose best layout:
  - Sequential process → flowchart layout (left to right or top to bottom)
  - Hierarchical → tree or mind map
  - Comparison → side-by-side columns
  - List of items → card grid (2-3 columns)
  - Relationships → network/arrows

TIPS:
- Adapt layout to content structure
- Use a mix of shapes and text
- Balance visual elements with whitespace
- Use a warm, inviting color palette (2-3 colors)
- Keep layouts clean and scannable
- Use arrows to show relationships
- Include visual anchors (colored highlights)
- Title always at the top, content below`;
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
  const orientation = getOrientation(canvasWidth, canvasHeight);
  const styleGuide = buildOrientedStyleGuide(templateId, orientation, canvasWidth, canvasHeight);
  if (!styleGuide) return base;
  return `${base}\n\n${styleGuide}`;
}

export const AI_TEMPLATES: (AITemplate & { styleGuide: string })[] = [
  {
    id: "flowchart",
    name: "Flowchart",
    description: "Process flows, decision trees, step-by-step workflows with arrows and decision diamonds",
    systemPrompt: "",
    styleGuide: "", // Now built dynamically by buildOrientedStyleGuide
  },
  {
    id: "architecture",
    name: "Architecture",
    description: "System architecture, microservices, network topology, deployment diagrams",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "mind-map",
    name: "Mind Map",
    description: "Central concept with branching sub-topics, radial layout for brainstorming",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "timeline",
    name: "Timeline",
    description: "Chronological events, project roadmaps, historical sequences, milestones",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "comparison",
    name: "Comparison",
    description: "Side-by-side comparisons, pros/cons, feature matrices, before/after",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "tech-tutorial",
    name: "Tech Tutorial",
    description: "Architecture diagrams, code flow, system design with technical visual elements",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "product-demo",
    name: "Product Demo",
    description: "Feature showcases, user flows, comparison charts for product presentations",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "knowledge-sharing",
    name: "Knowledge Sharing",
    description: "Educational illustrations, concept diagrams, learning content with clear hierarchy",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "business-plan",
    name: "Business Plan",
    description: "Strategy frameworks, market analysis, financial overviews, SWOT, funnels",
    systemPrompt: "",
    styleGuide: "",
  },
  {
    id: "general",
    name: "General",
    description: "Flexible layout that adapts to any content type with balanced visuals",
    systemPrompt: "",
    styleGuide: "",
  },
];
