# Design Guidelines: Minimalistic 4X Strategy Game

## Design Approach

**Selected Approach**: Hybrid - Drawing from minimalist game design principles (Into the Breach, Polytopia) with Material Design's clarity for complex UI systems.

**Core Principle**: Strategic clarity through minimalism. Every visual element must serve gameplay comprehension. Beauty emerges from restraint and precision.

---

## Typography System

**Font Stack**:
- Primary: Inter (UI, stats, buttons) - via Google Fonts
- Display: Space Grotesk (headings, civilization names) - via Google Fonts

**Hierarchy**:
- **H1** (Civilization names, major screens): text-4xl font-bold tracking-tight
- **H2** (Section headers, city names): text-2xl font-semibold
- **H3** (Panel headers, tech names): text-lg font-semibold
- **Body** (descriptions, tooltips): text-sm font-normal leading-relaxed
- **Stats/Numbers** (resources, combat values): text-base font-mono tabular-nums
- **Micro** (labels, hints): text-xs font-medium uppercase tracking-wide

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 1, 2, 4, 6, 8, and 12 exclusively
- **Micro spacing**: p-1, gap-2 (within components)
- **Component spacing**: p-4, gap-4 (standard padding)
- **Panel separation**: p-6, gap-6 (major UI sections)
- **Screen margins**: p-8, gap-8 (outer containers)

**Grid Structure**:
- Main game area: Flex container with hex-grid canvas taking 70% width
- Right sidebar: Fixed 30% width for panels (min-w-96 on large screens)
- Bottom bar: Fixed height h-16 for quick actions and turn controls
- All panels use rounded-lg borders with consistent p-6 padding

---

## Component Library

### A. Core Game Elements

**Hex Grid Canvas**:
- Clean geometric hexes with 2px stroke outlines
- Terrain indicated by subtle patterns (dots for forest, lines for mountains)
- Selected hex: border-4 with animated pulse (subtle, 1s duration)
- Movement range: dashed borders on valid destinations
- Fog of war: 60% opacity overlay with grain texture

**Unit Display**:
- Circular avatars (w-12 h-12) with civilization-themed icons from Heroicons
- Health bar: Thin progress strip below unit (h-1)
- Movement points: Small circular indicators (w-2 h-2) showing remaining moves
- Combat stats: Inline display in text-xs font-mono

**City Markers**:
- Square containers (w-16 h-16) with rounded-md
- City name in text-sm font-semibold truncated
- Population count in text-xs with user icon from Heroicons
- Production indicator: Small progress bar (h-1.5) at bottom

### B. UI Panels

**Right Sidebar Structure**:
```
- Top Panel (h-48): Selected unit/city details
- Middle Panel (flex-1): Context-dependent (tech tree, unit list, city production)
- Bottom Panel (h-32): Resource summary and end turn button
```

**Panel Design**:
- Border with border-2 and rounded-lg
- Header section with p-4 and border-b
- Content area with p-6 and divide-y for sections
- Subtle shadow (shadow-lg) for depth

**Resource Display**:
- Horizontal flex layout with gap-6
- Each resource: Icon (w-6 h-6 from Heroicons) + value in font-mono
- Use icons: currency-dollar (gold), beaker (science), users (population)

### C. Interactive Elements

**Buttons**:
- **Primary** (End Turn, Build Unit): px-6 py-3 rounded-md text-base font-semibold shadow-md
- **Secondary** (Cancel, Info): px-4 py-2 rounded-md text-sm border-2
- **Icon buttons**: p-2 rounded-md with Heroicons (24x24)
- Disabled state: opacity-50 cursor-not-allowed

**Tech Tree Nodes**:
- Card-based layout in grid-cols-3 with gap-4
- Each tech: p-4 rounded-lg border-2 with icon, name, cost
- Unlocked: full opacity | Locked: opacity-40
- Prerequisites: Connecting lines in SVG (stroke-2, dashed)

**Unit Cards** (for purchase/info):
- Grid layout grid-cols-2 md:grid-cols-3 gap-4
- Card structure: p-4 rounded-lg border with hover:border-4 transition
- Unit icon at top (w-16 h-16 mx-auto)
- Stats grid below (2 columns: stat label + value)

### D. Information Displays

**Combat Preview Modal**:
- Centered overlay (max-w-md) with backdrop-blur-sm background
- Two-column comparison: Attacker vs Defender
- Unit portraits (w-24 h-24) at top
- Stat comparison in table format with dividers
- Win probability as large percentage (text-4xl font-bold)
- Action buttons at bottom (Attack / Cancel)

**Tooltip System**:
- Max-width: max-w-xs
- Padding: p-3
- Small text: text-xs leading-relaxed
- Appears on hover with 200ms delay
- Positioned above/below element with arrow indicator

**Victory Screen**:
- Full-screen overlay with backdrop-blur-md
- Large centered panel (max-w-2xl)
- Victory type as H1 (text-5xl font-bold)
- Stats summary in grid-cols-2 layout
- Celebration icon from Heroicons (trophy, w-32 h-32)
- "Play Again" and "Main Menu" buttons

### E. Navigation & Controls

**Top Bar** (fixed, full-width, h-14):
- Civilization name/icon on left
- Current turn count centered (text-lg font-mono)
- Settings/Menu icon on right (p-2 rounded-md hover effect)

**Turn Controls** (bottom-right):
- End Turn button: Large, prominent (px-8 py-4 text-lg)
- Next/Previous unit: Icon buttons (chevron-left/right from Heroicons)
- Auto-explore toggle: Switch component

**Context Menu** (right-click on hex):
- Compact dropdown (min-w-48)
- List of actions with icons (gap-2 between icon and text)
- Hover state: subtle background change
- Dividers between action groups

---

## Screen Layouts

### Main Menu Screen
- Centered card (max-w-md)
- Game title in Space Grotesk (text-6xl font-bold)
- Button stack with gap-4: New Game, Load Game, Settings, Credits
- Minimal geometric background pattern (subtle grid or hex outlines)

### Civilization Selection
- Grid of civilization cards (grid-cols-2 lg:grid-cols-4 gap-6)
- Each card: p-6 rounded-xl border-2 with hover:scale-105 transition
- Civilization icon/emblem at top (w-24 h-24)
- Name in text-xl font-semibold
- Starting bonus description in text-sm
- Selected state: border-4 with checkmark icon

### Game Board
- Three-section layout:
  - Left: Minimal (just civilization info, collapsible)
  - Center: Hex grid canvas (flex-1)
  - Right: Context panels (w-1/3, max-w-md)
- Bottom bar for turn controls and quick stats
- All panels use consistent spacing (p-6) and borders

### Tech Tree Screen (Modal)
- Full-screen overlay with close button (top-right)
- Tree visualization in center (max-w-5xl mx-auto)
- Scrollable if needed (overflow-y-auto)
- Tech nodes in staggered columns (3-4 wide)
- Connection lines showing prerequisites
- Legend at bottom explaining icons and states

---

## Accessibility & Interaction

**Keyboard Navigation**:
- Arrow keys: Move map focus
- Tab: Cycle through interactive elements
- Space: Select/confirm
- Esc: Cancel/close modals
- Number keys: Quick-select units

**Visual Feedback**:
- All clickable elements: cursor-pointer
- Hover states: subtle brightness increase or border accent
- Active hex: animated outline (pulse 1s, subtle)
- Invalid actions: brief shake animation (use transform)
- Loading states: spinning icon (animate-spin from Tailwind)

**Focus States**:
- Ring-2 with offset on all interactive elements
- High contrast focus indicators for accessibility
- Skip to main content link for keyboard users

---

## Animation Guidelines

**Minimal Motion Philosophy** - Animate only for feedback and clarity:
- **Allowed**: Unit movement (300ms ease-in-out), selection highlights (pulse), modal fade-ins (200ms)
- **Forbidden**: Continuous background animations, parallax effects, unnecessary transitions
- **Hover states**: Max 150ms transition for border/shadow changes
- Respect `prefers-reduced-motion` media query

---

## Special Considerations

**Information Density Management**:
- Use collapsible sections with chevron icons for advanced stats
- Progressive disclosure: Show essentials, hide details until needed
- Tooltips for all complex mechanics (hover or tap to reveal)
- Clear visual hierarchy prevents overwhelming the player

**Civilization Theming**:
- Each civilization gets accent treatment in their color palette
- Applied to: borders, selected states, unit highlights, icons
- Maintain readability - all text remains on neutral backgrounds
- Use civilization-specific geometric patterns subtly in UI panels

**Responsive Breakpoints**:
- Desktop (lg: 1024px+): Full three-panel layout
- Tablet (md: 768px): Collapsible sidebar, larger touch targets
- Mobile: Not primary target, but game board should stack vertically if accessed

---

## Assets

**Icons**: Heroicons (outline and solid variants) via CDN - use for all UI elements, unit types, resources, technologies

**Images**: None required - this is a fully UI-driven game with geometric representations

**Special Elements**:
- Hex grid: Programmatically generated via Canvas/SVG
- Tech tree connections: SVG paths
- Patterns: CSS patterns or minimal SVG for terrain differentiation