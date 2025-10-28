import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  createGameSchema,
  moveUnitSchema,
  attackSchema,
  researchTechSchema,
  setCityProductionSchema,
  endTurnSchema
} from "@shared/schema";
import {
  createNewGame,
  moveUnit,
  attack,
  researchTechnology,
  setCityProduction,
  endTurn
} from "./gameEngine";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create new game
  app.post("/api/game/create", async (req, res) => {
    try {
      const input = createGameSchema.parse(req.body);
      const gameState = createNewGame(input);
      const savedGame = await storage.createGame(gameState);
      
      res.json({ gameId: savedGame.id });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get game state
  app.get("/api/game/:gameId", async (req, res) => {
    try {
      const { gameId } = req.params;
      const game = await storage.getGame(gameId);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      res.json(game);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Move unit
  app.post("/api/game/move-unit", async (req, res) => {
    try {
      const input = moveUnitSchema.parse(req.body);
      const game = await storage.getGame(input.gameId);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const updatedGame = moveUnit(game, input.unitId, input.targetQ, input.targetR);
      await storage.updateGame(input.gameId, updatedGame);
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Attack
  app.post("/api/game/attack", async (req, res) => {
    try {
      const input = attackSchema.parse(req.body);
      const game = await storage.getGame(input.gameId);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const updatedGame = attack(game, input.attackerUnitId, input.defenderUnitId);
      await storage.updateGame(input.gameId, updatedGame);
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Research technology
  app.post("/api/game/research-tech", async (req, res) => {
    try {
      const input = researchTechSchema.parse(req.body);
      const game = await storage.getGame(input.gameId);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const updatedGame = researchTechnology(game, input.techId);
      await storage.updateGame(input.gameId, updatedGame);
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Set city production
  app.post("/api/game/set-city-production", async (req, res) => {
    try {
      const input = setCityProductionSchema.parse(req.body);
      const game = await storage.getGame(input.gameId);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const updatedGame = setCityProduction(game, input.cityId, input.unitType);
      await storage.updateGame(input.gameId, updatedGame);
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // End turn
  app.post("/api/game/end-turn", async (req, res) => {
    try {
      const input = endTurnSchema.parse(req.body);
      const game = await storage.getGame(input.gameId);
      
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      
      const updatedGame = endTurn(game);
      await storage.updateGame(input.gameId, updatedGame);
      
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
