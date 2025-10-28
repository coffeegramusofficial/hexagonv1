# Hexadom - Minimalistic 4X Strategy Game

## Overview

Hexadom is a turn-based 4X strategy game (Explore, Expand, Exploit, Exterminate) built with a minimalist design philosophy inspired by games like Polytopia and Into the Breach. The game features hex-grid maps, multiple civilizations with unique bonuses, technology research trees, city management, and various victory conditions including domination, technology, and score-based wins.

The application is a full-stack web game using React for the frontend with a shadcn/ui component library, Express.js for the backend API, and currently implements in-memory storage with planned PostgreSQL database integration via Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling:**
- React 18+ with TypeScript for type safety
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management with polling for real-time game updates

**UI System:**
- shadcn/ui component library (New York variant) providing accessible, customizable components
- Tailwind CSS for styling with a custom design system
- Radix UI primitives for accessible, unstyled component foundations
- Custom design guidelines emphasizing minimalism with Material Design influences
- Typography: Inter for UI/stats, Space Grotesk for headings/display text (loaded via Google Fonts)

**State Management:**
- React Query handles server state with 1-second polling intervals for game updates
- Local React state for UI interactions (selected tiles, units, combat previews)
- No global state management library - leverages React Query's caching and hooks pattern

**Game Rendering:**
- HTML5 Canvas for hex-grid map rendering with custom hex utilities
- Axial coordinate system for hexagon positioning and calculations
- Manual canvas drawing with terrain coloring, unit/city overlays, and fog of war

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript for RESTful API endpoints
- ESM module system throughout the codebase
- Custom middleware for request logging and JSON parsing with raw body preservation

**Game Engine:**
- Pure TypeScript game logic separated from HTTP layer
- Functional approach to game state transformations
- Core systems include:
  - Map generation with procedural terrain distribution
  - Turn-based action processing (unit movement, combat, city production)
  - Technology tree with prerequisite validation
  - AI player logic for opponent civilizations
  - Victory condition checking (domination, technology, score)

**API Design:**
- RESTful endpoints for game lifecycle:
  - `POST /api/game/create` - Initialize new game
  - `GET /api/game/:gameId` - Fetch current game state
  - `POST /api/game/:gameId/*` - Execute game actions (move, attack, research, etc.)
- Zod schema validation on all inputs using `drizzle-zod` integration
- JSON responses with consistent error handling

### Data Storage Solutions

**Current Implementation:**
- In-memory storage using Map data structures
- `IStorage` interface abstraction allows storage backend swapping
- Game state persisted as complete objects with UUIDs

**Planned Database Integration:**
- PostgreSQL via Neon serverless driver
- Drizzle ORM for type-safe database queries
- Schema defined in `shared/schema.ts` using Drizzle table definitions
- Migration support configured via `drizzle-kit`
- Session storage planned using `connect-pg-simple` for Express sessions

**Data Models:**
- `GameState` - Root game object containing all game entities
- `HexTile` - Map tiles with axial coordinates, terrain, ownership
- `Unit` - Military units with stats, position, and movement
- `City` - Player settlements with population and production
- `Player` - Civilization state including resources, technologies, units
- Technology tree with prerequisite relationships

### Authentication & Authorization

**Current State:**
- No authentication system implemented
- Games identified by UUID, publicly accessible
- Session management dependencies present but not configured

**Planned Implementation:**
- Express sessions with PostgreSQL storage
- Cookie-based authentication with secure, httpOnly flags
- User accounts to track game ownership and history

### External Dependencies

**Third-Party UI Libraries:**
- Radix UI component primitives (dialogs, dropdowns, tooltips, etc.)
- Lucide React for consistent iconography
- cmdk for command palette functionality
- embla-carousel for potential carousel components

**Development Tools:**
- Replit-specific plugins for development experience (error overlay, cartographer, dev banner)
- TSX for TypeScript execution in development
- esbuild for production server bundling

**Database & ORM:**
- `@neondatabase/serverless` - Serverless PostgreSQL driver
- `drizzle-orm` - Type-safe ORM with schema-first approach
- `drizzle-zod` - Generate Zod validators from Drizzle schemas
- `connect-pg-simple` - PostgreSQL session store for Express

**Styling & Utilities:**
- `tailwindcss` with `autoprefixer` PostCSS plugin
- `class-variance-authority` for component variant management
- `clsx` and `tailwind-merge` for conditional class composition
- `date-fns` for date manipulation

**Form Handling:**
- React Hook Form with Zod resolvers for form validation
- Integration with shadcn form components

**Type Safety:**
- Shared TypeScript schema between client and server via `@shared` alias
- Zod for runtime validation matching TypeScript types
- Strict TypeScript configuration with no implicit any