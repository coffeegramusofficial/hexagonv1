import {
  GameState,
  Player,
  HexTile,
  Unit,
  City,
  CivilizationType,
  TerrainType,
  UNIT_TEMPLATES,
  TECHNOLOGIES,
  TechnologyId,
  UnitType,
  CreateGameInput
} from "@shared/schema";
import { randomUUID } from "crypto";

// ============================================================================
// MAP GENERATION
// ============================================================================

function generateMap(width: number, height: number): HexTile[] {
  const tiles: HexTile[] = [];
  
  // Generate hex grid using axial coordinates
  const radius = Math.floor(Math.min(width, height) / 2);
  
  for (let q = -radius; q <= radius; q++) {
    for (let r = -radius; r <= radius; r++) {
      if (Math.abs(q + r) > radius) continue;
      
      // Generate terrain based on noise-like patterns
      let terrain: TerrainType = 'grass';
      const distanceFromCenter = Math.sqrt(q * q + r * r);
      const random = Math.random();
      
      if (distanceFromCenter > radius * 0.8 && random < 0.6) {
        terrain = 'water';
      } else if (random < 0.15) {
        terrain = 'forest';
      } else if (random < 0.25) {
        terrain = 'mountain';
      } else {
        terrain = 'grass';
      }
      
      tiles.push({
        q,
        r,
        terrain,
        explored: false
      });
    }
  }
  
  return tiles;
}

function getStartingPosition(tiles: HexTile[], playerIndex: number, totalPlayers: number): { q: number; r: number } {
  // Place players in different quadrants
  const angle = (2 * Math.PI * playerIndex) / totalPlayers;
  const distance = 3;
  const q = Math.round(distance * Math.cos(angle));
  const r = Math.round(distance * Math.sin(angle));
  
  // Find nearest grass tile
  const tile = tiles.find(t => t.q === q && t.r === r && t.terrain === 'grass');
  if (tile) {
    return { q: tile.q, r: tile.r };
  }
  
  // Fallback to origin
  return { q: 0, r: 0 };
}

// ============================================================================
// GAME CREATION
// ============================================================================

export function createNewGame(input: CreateGameInput): GameState {
  const { playerCivilization, mapSize, numAIPlayers } = input;
  
  // Determine map dimensions
  const mapDimensions = {
    small: { width: 8, height: 8 },
    medium: { width: 12, height: 12 },
    large: { width: 16, height: 16 }
  };
  const dimensions = mapDimensions[mapSize];
  
  // Generate map
  const tiles = generateMap(dimensions.width, dimensions.height);
  
  // Create players
  const totalPlayers = 1 + numAIPlayers;
  const civilizations: CivilizationType[] = ['imperius', 'bardur', 'oumaji', 'kickoo'];
  
  const players: Player[] = [];
  const units: Unit[] = [];
  const cities: City[] = [];
  
  // Human player
  const humanPlayer: Player = {
    id: 0,
    civilizationType: playerCivilization,
    isAI: false,
    name: 'You',
    gold: 10,
    science: 0,
    score: 0,
    technologies: getStartingTech(playerCivilization),
    isEliminated: false
  };
  players.push(humanPlayer);
  
  // Add starting units and city for human player
  const humanStartPos = getStartingPosition(tiles, 0, totalPlayers);
  
  // Starting warrior
  const startingWarrior: Unit = {
    id: randomUUID(),
    type: 'warrior',
    playerId: 0,
    q: humanStartPos.q,
    r: humanStartPos.r,
    health: 10,
    maxHealth: 10,
    attack: 2,
    defense: 2,
    movement: 1,
    maxMovement: 1,
    hasActed: false
  };
  units.push(startingWarrior);
  
  // Starting city
  const startingCity: City = {
    id: randomUUID(),
    name: 'Capital',
    playerId: 0,
    q: humanStartPos.q + 1,
    r: humanStartPos.r - 1,
    population: 1,
    production: 2
  };
  cities.push(startingCity);
  
  // Reveal tiles around starting position
  exploreTilesAround(tiles, humanStartPos, 2);
  
  // AI players
  for (let i = 0; i < numAIPlayers; i++) {
    const aiCiv = civilizations[(i + 1) % civilizations.length];
    const aiPlayer: Player = {
      id: i + 1,
      civilizationType: aiCiv,
      isAI: true,
      name: `AI ${i + 1}`,
      gold: 10,
      science: 0,
      score: 0,
      technologies: getStartingTech(aiCiv),
      isEliminated: false
    };
    players.push(aiPlayer);
    
    const aiStartPos = getStartingPosition(tiles, i + 1, totalPlayers);
    
    // AI starting warrior
    const aiWarrior: Unit = {
      id: randomUUID(),
      type: 'warrior',
      playerId: i + 1,
      q: aiStartPos.q,
      r: aiStartPos.r,
      health: 10,
      maxHealth: 10,
      attack: 2,
      defense: 2,
      movement: 1,
      maxMovement: 1,
      hasActed: false
    };
    units.push(aiWarrior);
    
    // AI starting city
    const aiCity: City = {
      id: randomUUID(),
      name: `${aiCiv} Capital`,
      playerId: i + 1,
      q: aiStartPos.q + 1,
      r: aiStartPos.r - 1,
      population: 1,
      production: 2
    };
    cities.push(aiCity);
  }
  
  return {
    id: '',
    turnNumber: 1,
    currentPlayerId: 0,
    players,
    tiles,
    units,
    cities,
    mapWidth: dimensions.width,
    mapHeight: dimensions.height,
    gameOver: false
  };
}

function getStartingTech(civ: CivilizationType): TechnologyId[] {
  const startingTechs: Record<CivilizationType, TechnologyId[]> = {
    imperius: ['organization'],
    bardur: ['hunting'],
    oumaji: ['riding'],
    kickoo: ['hunting'] // Fishing would be 'fishing' but we use hunting for simplicity
  };
  return startingTechs[civ] || [];
}

function exploreTilesAround(tiles: HexTile[], center: { q: number; r: number }, range: number) {
  for (const tile of tiles) {
    const distance = hexDistance(center, tile);
    if (distance <= range) {
      tile.explored = true;
    }
  }
}

function hexDistance(a: { q: number; r: number }, b: { q: number; r: number }): number {
  return (Math.abs(a.q - b.q) + Math.abs(a.q + a.r - b.q - b.r) + Math.abs(a.r - b.r)) / 2;
}

// ============================================================================
// UNIT MOVEMENT
// ============================================================================

export function moveUnit(
  gameState: GameState,
  unitId: string,
  targetQ: number,
  targetR: number
): GameState {
  const unit = gameState.units.find(u => u.id === unitId);
  if (!unit) throw new Error('Unit not found');
  
  if (unit.playerId !== gameState.currentPlayerId) {
    throw new Error('Not your unit');
  }
  
  if (unit.hasActed) {
    throw new Error('Unit has already acted this turn');
  }
  
  const distance = hexDistance(unit, { q: targetQ, r: targetR });
  if (distance > unit.movement) {
    throw new Error('Target too far away');
  }
  
  // Check if target tile exists and is valid
  const targetTile = gameState.tiles.find(t => t.q === targetQ && t.r === targetR);
  if (!targetTile) throw new Error('Invalid target tile');
  
  if (targetTile.terrain === 'water') {
    throw new Error('Cannot move to water');
  }
  
  // Check for units on target tile
  const unitOnTarget = gameState.units.find(u => u.q === targetQ && u.r === targetR);
  if (unitOnTarget) {
    throw new Error('Tile occupied');
  }
  
  // Move unit
  unit.q = targetQ;
  unit.r = targetR;
  unit.movement = 0;
  unit.hasActed = true;
  
  // Explore tiles around new position
  exploreTilesAround(gameState.tiles, { q: targetQ, r: targetR }, 2);
  
  return gameState;
}

// ============================================================================
// COMBAT
// ============================================================================

export function attack(
  gameState: GameState,
  attackerUnitId: string,
  defenderUnitId: string
): GameState {
  const attacker = gameState.units.find(u => u.id === attackerUnitId);
  const defender = gameState.units.find(u => u.id === defenderUnitId);
  
  if (!attacker || !defender) throw new Error('Unit not found');
  
  if (attacker.playerId !== gameState.currentPlayerId) {
    throw new Error('Not your unit');
  }
  
  if (attacker.playerId === defender.playerId) {
    throw new Error('Cannot attack friendly unit');
  }
  
  if (attacker.hasActed) {
    throw new Error('Unit has already acted');
  }
  
  const distance = hexDistance(attacker, defender);
  if (distance > 1) {
    throw new Error('Target too far away');
  }
  
  // Combat calculation
  const attackerDamage = Math.max(1, attacker.attack - defender.defense / 2);
  const defenderDamage = Math.max(1, defender.attack - attacker.defense / 2);
  
  // Apply damage with some randomness
  const randomFactor = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
  defender.health -= Math.round(attackerDamage * randomFactor);
  
  // Defender counter-attacks if alive
  if (defender.health > 0) {
    attacker.health -= Math.round(defenderDamage * randomFactor * 0.5); // Counter-attack is weaker
  }
  
  // Mark attacker as acted
  attacker.hasActed = true;
  
  // Remove dead units
  gameState.units = gameState.units.filter(u => u.health > 0);
  
  // Update player score
  const attackerPlayer = gameState.players.find(p => p.id === attacker.playerId);
  if (attackerPlayer && defender.health <= 0) {
    attackerPlayer.score += 10;
  }
  
  return gameState;
}

// ============================================================================
// TECHNOLOGY
// ============================================================================

export function researchTechnology(
  gameState: GameState,
  techId: string
): GameState {
  const player = gameState.players.find(p => p.id === gameState.currentPlayerId);
  if (!player) throw new Error('Player not found');
  
  const tech = TECHNOLOGIES.find(t => t.id === techId);
  if (!tech) throw new Error('Technology not found');
  
  if (player.technologies.includes(techId as TechnologyId)) {
    throw new Error('Already researched');
  }
  
  // Check prerequisites
  for (const prereq of tech.prerequisites) {
    if (!player.technologies.includes(prereq)) {
      throw new Error('Missing prerequisites');
    }
  }
  
  if (player.science < tech.cost) {
    throw new Error('Not enough science');
  }
  
  player.science -= tech.cost;
  player.technologies.push(techId as TechnologyId);
  player.score += tech.cost;
  
  return gameState;
}

// ============================================================================
// CITY PRODUCTION
// ============================================================================

export function setCityProduction(
  gameState: GameState,
  cityId: string,
  unitType: UnitType
): GameState {
  const city = gameState.cities.find(c => c.id === cityId);
  if (!city) throw new Error('City not found');
  
  if (city.playerId !== gameState.currentPlayerId) {
    throw new Error('Not your city');
  }
  
  const template = UNIT_TEMPLATES.find(t => t.type === unitType);
  if (!template) throw new Error('Invalid unit type');
  
  // Check if player has required tech
  const player = gameState.players.find(p => p.id === city.playerId);
  if (template.requiredTech && player && !player.technologies.includes(template.requiredTech)) {
    throw new Error('Missing required technology');
  }
  
  city.currentProduction = {
    type: 'unit',
    unitType,
    progress: 0
  };
  
  return gameState;
}

// ============================================================================
// END TURN
// ============================================================================

export function endTurn(gameState: GameState): GameState {
  // Reset unit actions
  for (const unit of gameState.units) {
    if (unit.playerId === gameState.currentPlayerId) {
      unit.hasActed = false;
      unit.movement = unit.maxMovement;
    }
  }
  
  // City production
  const currentPlayer = gameState.players.find(p => p.id === gameState.currentPlayerId);
  if (currentPlayer) {
    for (const city of gameState.cities) {
      if (city.playerId === gameState.currentPlayerId && city.currentProduction) {
        city.currentProduction.progress += city.production;
        
        const template = UNIT_TEMPLATES.find(t => t.type === city.currentProduction.unitType);
        if (template && city.currentProduction.progress >= template.cost) {
          // Create new unit
          const newUnit: Unit = {
            id: randomUUID(),
            type: city.currentProduction.unitType,
            playerId: city.playerId,
            q: city.q,
            r: city.r,
            health: template.maxHealth,
            maxHealth: template.maxHealth,
            attack: template.attack,
            defense: template.defense,
            movement: template.movement,
            maxMovement: template.movement,
            hasActed: true // Can't act on the turn it's created
          };
          gameState.units.push(newUnit);
          
          // Reset production
          city.currentProduction.progress = 0;
        }
      }
    }
    
    // Generate resources
    currentPlayer.gold += gameState.cities.filter(c => c.playerId === gameState.currentPlayerId).length * 2;
    currentPlayer.science += gameState.cities.filter(c => c.playerId === gameState.currentPlayerId).length;
    currentPlayer.score += 1;
  }
  
  // Move to next player
  let nextPlayerId = (gameState.currentPlayerId + 1) % gameState.players.length;
  
  // Skip eliminated players
  while (gameState.players[nextPlayerId].isEliminated) {
    nextPlayerId = (nextPlayerId + 1) % gameState.players.length;
  }
  
  gameState.currentPlayerId = nextPlayerId;
  
  // If back to player 0, increment turn
  if (nextPlayerId === 0) {
    gameState.turnNumber += 1;
  }
  
  // AI turn processing
  if (gameState.players[nextPlayerId].isAI) {
    processAITurn(gameState);
  }
  
  // Check victory conditions
  checkVictoryConditions(gameState);
  
  return gameState;
}

// ============================================================================
// AI LOGIC
// ============================================================================

function processAITurn(gameState: GameState) {
  const aiPlayer = gameState.players[gameState.currentPlayerId];
  if (!aiPlayer || !aiPlayer.isAI) return;
  
  // Simple AI: Move units randomly, attack if possible
  const aiUnits = gameState.units.filter(u => u.playerId === aiPlayer.id);
  
  for (const unit of aiUnits) {
    if (unit.hasActed) continue;
    
    // Look for nearby enemy units
    const enemies = gameState.units.filter(u => 
      u.playerId !== aiPlayer.id && 
      hexDistance(unit, u) === 1
    );
    
    if (enemies.length > 0) {
      // Attack first enemy
      try {
        attack(gameState, unit.id, enemies[0].id);
      } catch (e) {
        // Ignore errors
      }
    } else {
      // Move randomly
      const neighbors = [
        { q: unit.q + 1, r: unit.r },
        { q: unit.q - 1, r: unit.r },
        { q: unit.q, r: unit.r + 1 },
        { q: unit.q, r: unit.r - 1 },
        { q: unit.q + 1, r: unit.r - 1 },
        { q: unit.q - 1, r: unit.r + 1 }
      ];
      
      const validMoves = neighbors.filter(pos => {
        const tile = gameState.tiles.find(t => t.q === pos.q && t.r === pos.r);
        if (!tile || tile.terrain === 'water') return false;
        const occupied = gameState.units.find(u => u.q === pos.q && u.r === pos.r);
        return !occupied;
      });
      
      if (validMoves.length > 0) {
        const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        try {
          moveUnit(gameState, unit.id, randomMove.q, randomMove.r);
        } catch (e) {
          // Ignore errors
        }
      }
    }
  }
  
  // AI city production
  const aiCities = gameState.cities.filter(c => c.playerId === aiPlayer.id);
  for (const city of aiCities) {
    if (!city.currentProduction) {
      // Start producing warriors
      try {
        setCityProduction(gameState, city.id, 'warrior');
      } catch (e) {
        // Ignore errors
      }
    }
  }
  
  // Recursively process next turn if still AI
  endTurn(gameState);
}

// ============================================================================
// VICTORY CONDITIONS
// ============================================================================

function checkVictoryConditions(gameState: GameState) {
  const activePlayers = gameState.players.filter(p => !p.isEliminated);
  
  // Check if players have any units or cities
  for (const player of activePlayers) {
    const hasUnits = gameState.units.some(u => u.playerId === player.id);
    const hasCities = gameState.cities.some(c => c.playerId === player.id);
    
    if (!hasUnits && !hasCities) {
      player.isEliminated = true;
    }
  }
  
  const remainingPlayers = gameState.players.filter(p => !p.isEliminated);
  
  // Domination victory
  if (remainingPlayers.length === 1) {
    gameState.gameOver = true;
    gameState.winner = {
      playerId: remainingPlayers[0].id,
      victoryType: 'domination'
    };
    return;
  }
  
  // Technology victory (research Philosophy)
  for (const player of remainingPlayers) {
    if (player.technologies.includes('philosophy')) {
      gameState.gameOver = true;
      gameState.winner = {
        playerId: player.id,
        victoryType: 'technology'
      };
      return;
    }
  }
  
  // Score victory (after 100 turns)
  if (gameState.turnNumber >= 100) {
    const highestScore = Math.max(...remainingPlayers.map(p => p.score));
    const winner = remainingPlayers.find(p => p.score === highestScore);
    
    if (winner) {
      gameState.gameOver = true;
      gameState.winner = {
        playerId: winner.id,
        victoryType: 'score'
      };
    }
  }
}
