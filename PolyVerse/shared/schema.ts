import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================================================
// GAME DATA MODELS
// ============================================================================

// Terrain Types
export type TerrainType = 'water' | 'grass' | 'forest' | 'mountain';

// Civilization Types
export type CivilizationType = 'imperius' | 'bardur' | 'oumaji' | 'kickoo';

// Unit Types
export type UnitType = 'warrior' | 'archer' | 'rider';

// Technology Types
export type TechnologyId = 'climbing' | 'hunting' | 'organization' | 'riding' | 'archery' | 'farming' | 'shields' | 'roads' | 'mathematics' | 'philosophy';

// Victory Conditions
export type VictoryType = 'domination' | 'technology' | 'score';

// ============================================================================
// HEX TILE
// ============================================================================

export interface HexTile {
  q: number; // Axial coordinates
  r: number;
  terrain: TerrainType;
  cityId?: string;
  unitId?: string;
  explored: boolean; // Fog of war
  ownerId?: number; // Player who owns this tile
}

// ============================================================================
// CIVILIZATION
// ============================================================================

export interface Civilization {
  id: CivilizationType;
  name: string;
  color: string; // Hex color for UI theming
  description: string;
  startingBonus: string;
}

export const CIVILIZATIONS: Civilization[] = [
  {
    id: 'imperius',
    name: 'Imperius',
    color: '#3b82f6', // Blue
    description: 'Masters of organization and structure',
    startingBonus: 'Start with Organization tech'
  },
  {
    id: 'bardur',
    name: 'Bardur',
    color: '#10b981', // Green
    description: 'Hunters and forest dwellers',
    startingBonus: 'Start with Hunting tech'
  },
  {
    id: 'oumaji',
    name: 'Oumaji',
    color: '#f59e0b', // Orange
    description: 'Swift riders of the plains',
    startingBonus: 'Start with Riding tech'
  },
  {
    id: 'kickoo',
    name: 'Kickoo',
    color: '#06b6d4', // Cyan
    description: 'Seafaring civilization',
    startingBonus: 'Start with Fishing tech'
  }
];

// ============================================================================
// UNIT
// ============================================================================

export interface Unit {
  id: string;
  type: UnitType;
  playerId: number;
  q: number;
  r: number;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  movement: number;
  maxMovement: number;
  hasActed: boolean;
}

export interface UnitTemplate {
  type: UnitType;
  name: string;
  cost: number;
  maxHealth: number;
  attack: number;
  defense: number;
  movement: number;
  requiredTech?: TechnologyId;
}

export const UNIT_TEMPLATES: UnitTemplate[] = [
  {
    type: 'warrior',
    name: 'Warrior',
    cost: 2,
    maxHealth: 10,
    attack: 2,
    defense: 2,
    movement: 1
  },
  {
    type: 'archer',
    name: 'Archer',
    cost: 3,
    maxHealth: 8,
    attack: 3,
    defense: 1,
    movement: 1,
    requiredTech: 'archery'
  },
  {
    type: 'rider',
    name: 'Rider',
    cost: 3,
    maxHealth: 8,
    attack: 2,
    defense: 1,
    movement: 2,
    requiredTech: 'riding'
  }
];

// ============================================================================
// CITY
// ============================================================================

export interface City {
  id: string;
  name: string;
  playerId: number;
  q: number;
  r: number;
  population: number;
  production: number;
  currentProduction?: {
    type: 'unit';
    unitType: UnitType;
    progress: number;
  };
}

// ============================================================================
// TECHNOLOGY
// ============================================================================

export interface Technology {
  id: TechnologyId;
  name: string;
  cost: number;
  description: string;
  prerequisites: TechnologyId[];
}

export const TECHNOLOGIES: Technology[] = [
  {
    id: 'climbing',
    name: 'Climbing',
    cost: 5,
    description: 'Move through mountains',
    prerequisites: []
  },
  {
    id: 'hunting',
    name: 'Hunting',
    cost: 5,
    description: 'Gather resources from forests',
    prerequisites: []
  },
  {
    id: 'organization',
    name: 'Organization',
    cost: 5,
    description: 'Increase city production',
    prerequisites: []
  },
  {
    id: 'riding',
    name: 'Riding',
    cost: 8,
    description: 'Unlock Rider units',
    prerequisites: []
  },
  {
    id: 'archery',
    name: 'Archery',
    cost: 8,
    description: 'Unlock Archer units',
    prerequisites: ['hunting']
  },
  {
    id: 'farming',
    name: 'Farming',
    cost: 10,
    description: 'Increase population growth',
    prerequisites: ['organization']
  },
  {
    id: 'shields',
    name: 'Shields',
    cost: 10,
    description: 'Improve unit defense',
    prerequisites: ['climbing']
  },
  {
    id: 'roads',
    name: 'Roads',
    cost: 12,
    description: 'Units move faster',
    prerequisites: ['riding']
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    cost: 15,
    description: 'Advanced building options',
    prerequisites: ['farming']
  },
  {
    id: 'philosophy',
    name: 'Philosophy',
    cost: 20,
    description: 'Win by technology victory',
    prerequisites: ['mathematics']
  }
];

// ============================================================================
// PLAYER
// ============================================================================

export interface Player {
  id: number;
  civilizationType: CivilizationType;
  isAI: boolean;
  name: string;
  gold: number;
  science: number;
  score: number;
  technologies: TechnologyId[];
  isEliminated: boolean;
}

// ============================================================================
// GAME STATE
// ============================================================================

export interface GameState {
  id: string;
  turnNumber: number;
  currentPlayerId: number;
  players: Player[];
  tiles: HexTile[];
  units: Unit[];
  cities: City[];
  mapWidth: number;
  mapHeight: number;
  gameOver: boolean;
  winner?: {
    playerId: number;
    victoryType: VictoryType;
  };
}

// ============================================================================
// API SCHEMAS
// ============================================================================

export const createGameSchema = z.object({
  playerCivilization: z.enum(['imperius', 'bardur', 'oumaji', 'kickoo']),
  mapSize: z.enum(['small', 'medium', 'large']).default('medium'),
  numAIPlayers: z.number().min(1).max(3).default(2)
});

export type CreateGameInput = z.infer<typeof createGameSchema>;

export const moveUnitSchema = z.object({
  gameId: z.string(),
  unitId: z.string(),
  targetQ: z.number(),
  targetR: z.number()
});

export type MoveUnitInput = z.infer<typeof moveUnitSchema>;

export const attackSchema = z.object({
  gameId: z.string(),
  attackerUnitId: z.string(),
  defenderUnitId: z.string()
});

export type AttackInput = z.infer<typeof attackSchema>;

export const foundCitySchema = z.object({
  gameId: z.string(),
  q: z.number(),
  r: z.number(),
  cityName: z.string()
});

export type FoundCityInput = z.infer<typeof foundCitySchema>;

export const researchTechSchema = z.object({
  gameId: z.string(),
  techId: z.string()
});

export type ResearchTechInput = z.infer<typeof researchTechSchema>;

export const setCityProductionSchema = z.object({
  gameId: z.string(),
  cityId: z.string(),
  unitType: z.enum(['warrior', 'archer', 'rider'])
});

export type SetCityProductionInput = z.infer<typeof setCityProductionSchema>;

export const endTurnSchema = z.object({
  gameId: z.string()
});

export type EndTurnInput = z.infer<typeof endTurnSchema>;
