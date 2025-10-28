import { GameState } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Game operations
  createGame(gameState: GameState): Promise<GameState>;
  getGame(id: string): Promise<GameState | undefined>;
  updateGame(id: string, gameState: GameState): Promise<GameState>;
  deleteGame(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private games: Map<string, GameState>;

  constructor() {
    this.games = new Map();
  }

  async createGame(gameState: GameState): Promise<GameState> {
    const id = randomUUID();
    const game: GameState = { ...gameState, id };
    this.games.set(id, game);
    return game;
  }

  async getGame(id: string): Promise<GameState | undefined> {
    return this.games.get(id);
  }

  async updateGame(id: string, gameState: GameState): Promise<GameState> {
    this.games.set(id, gameState);
    return gameState;
  }

  async deleteGame(id: string): Promise<void> {
    this.games.delete(id);
  }
}

export const storage = new MemStorage();
