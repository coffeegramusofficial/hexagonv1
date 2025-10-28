import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { GameState, Unit, City, CIVILIZATIONS, HexTile, UnitType, TechnologyId } from '@shared/schema';
import { HexCanvas } from '@/components/HexCanvas';
import { UnitCard } from '@/components/UnitCard';
import { CityPanel } from '@/components/CityPanel';
import { TechTree } from '@/components/TechTree';
import { CombatPreview } from '@/components/CombatPreview';
import { VictoryScreen } from '@/components/VictoryScreen';
import { ResourceBar } from '@/components/ResourceBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { HexCoord, hexEquals, hexDistance, getHexesInRange } from '@/lib/hexUtils';
import { 
  ChevronRight, 
  FlaskConical, 
  Info, 
  ArrowLeft,
  MapPin
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Game() {
  const { gameId } = useParams<{ gameId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // UI State
  const [selectedHex, setSelectedHex] = useState<HexCoord | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [validMoves, setValidMoves] = useState<HexCoord[]>([]);
  const [techTreeOpen, setTechTreeOpen] = useState(false);
  const [combatPreview, setCombatPreview] = useState<{
    attacker: Unit;
    defender: Unit;
  } | null>(null);

  // Fetch game state
  const { data: gameState, isLoading } = useQuery<GameState>({
    queryKey: ['/api/game', gameId],
    refetchInterval: 1000, // Poll for updates
    enabled: !!gameId
  });

  // Get current player
  const currentPlayer = gameState?.players.find(p => p.id === gameState.currentPlayerId);
  const currentCiv = CIVILIZATIONS.find(c => c.id === currentPlayer?.civilizationType);

  // Create civilization color map
  const civColors = gameState?.players.reduce((acc, player) => {
    const civ = CIVILIZATIONS.find(c => c.id === player.civilizationType);
    if (civ) {
      acc[player.civilizationType] = civ.color;
    }
    return acc;
  }, {} as Record<string, string>) || {};

  // Mutations
  const moveUnitMutation = useMutation({
    mutationFn: async ({ unitId, targetQ, targetR }: { unitId: string; targetQ: number; targetR: number }) => {
      return await apiRequest('POST', '/api/game/move-unit', {
        gameId,
        unitId,
        targetQ,
        targetR
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game', gameId] });
      setSelectedUnit(null);
      setValidMoves([]);
    },
    onError: (error: Error) => {
      toast({
        title: 'Movement Failed',
        description: error.message,
        variant: 'destructive'
      });
    }
  });

  const attackMutation = useMutation({
    mutationFn: async ({ attackerUnitId, defenderUnitId }: { attackerUnitId: string; defenderUnitId: string }) => {
      return await apiRequest('POST', '/api/game/attack', {
        gameId,
        attackerUnitId,
        defenderUnitId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game', gameId] });
      setCombatPreview(null);
      setSelectedUnit(null);
      setValidMoves([]);
      toast({
        title: 'Combat Complete',
        description: 'The battle has concluded'
      });
    }
  });

  const endTurnMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/game/end-turn', { gameId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game', gameId] });
      setSelectedUnit(null);
      setSelectedCity(null);
      setValidMoves([]);
    }
  });

  const researchTechMutation = useMutation({
    mutationFn: async (techId: TechnologyId) => {
      return await apiRequest('POST', '/api/game/research-tech', {
        gameId,
        techId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game', gameId] });
      toast({
        title: 'Research Complete',
        description: 'New technology unlocked!'
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Research Failed',
        description: error.message,
        variant: 'destructive'
      });
    }
  });

  const setCityProductionMutation = useMutation({
    mutationFn: async ({ cityId, unitType }: { cityId: string; unitType: UnitType }) => {
      return await apiRequest('POST', '/api/game/set-city-production', {
        gameId,
        cityId,
        unitType
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game', gameId] });
      toast({
        title: 'Production Set',
        description: 'City is now producing units'
      });
    }
  });

  // Update selected unit when game state changes
  useEffect(() => {
    if (selectedUnit && gameState) {
      const updatedUnit = gameState.units.find(u => u.id === selectedUnit.id);
      setSelectedUnit(updatedUnit || null);
    }
    if (selectedCity && gameState) {
      const updatedCity = gameState.cities.find(c => c.id === selectedCity.id);
      setSelectedCity(updatedCity || null);
    }
  }, [gameState, selectedUnit?.id, selectedCity?.id]);

  // Calculate valid moves for selected unit
  useEffect(() => {
    if (!selectedUnit || !gameState) {
      setValidMoves([]);
      return;
    }

    const range = selectedUnit.movement;
    const possibleMoves = getHexesInRange({ q: selectedUnit.q, r: selectedUnit.r }, range);
    
    const valid = possibleMoves.filter(hex => {
      // Check if tile exists
      const tile = gameState.tiles.find(t => hexEquals(t, hex));
      if (!tile) return false;

      // Can't move to water (for now)
      if (tile.terrain === 'water') return false;

      // Can't move to tiles with friendly units
      const unitOnTile = gameState.units.find(u => hexEquals(u, hex));
      if (unitOnTile && unitOnTile.playerId === selectedUnit.playerId) return false;

      // Must be within movement range
      const distance = hexDistance({ q: selectedUnit.q, r: selectedUnit.r }, hex);
      if (distance > range) return false;

      return true;
    });

    setValidMoves(valid);
  }, [selectedUnit, gameState]);

  const handleHexClick = (hex: HexCoord) => {
    if (!gameState || !currentPlayer) return;

    // Check if there's a unit on this hex
    const clickedUnit = gameState.units.find(u => hexEquals(u, hex) && u.playerId === currentPlayer.id);
    
    if (clickedUnit) {
      setSelectedUnit(clickedUnit);
      setSelectedCity(null);
      setSelectedHex(hex);
      return;
    }

    // Check if there's a city on this hex
    const clickedCity = gameState.cities.find(c => hexEquals(c, hex) && c.playerId === currentPlayer.id);
    
    if (clickedCity) {
      setSelectedCity(clickedCity);
      setSelectedUnit(null);
      setSelectedHex(hex);
      return;
    }

    // If a unit is selected, try to move or attack
    if (selectedUnit) {
      const isValidMove = validMoves.some(move => hexEquals(move, hex));
      
      if (isValidMove) {
        // Check if there's an enemy unit to attack
        const enemyUnit = gameState.units.find(u => 
          hexEquals(u, hex) && u.playerId !== selectedUnit.playerId
        );

        if (enemyUnit) {
          // Show combat preview
          setCombatPreview({
            attacker: selectedUnit,
            defender: enemyUnit
          });
        } else {
          // Move unit
          moveUnitMutation.mutate({
            unitId: selectedUnit.id,
            targetQ: hex.q,
            targetR: hex.r
          });
        }
      }
    }

    setSelectedHex(hex);
  };

  const handleConfirmAttack = () => {
    if (combatPreview) {
      attackMutation.mutate({
        attackerUnitId: combatPreview.attacker.id,
        defenderUnitId: combatPreview.defender.id
      });
    }
  };

  const handleProduceUnit = (unitType: UnitType) => {
    if (selectedCity) {
      setCityProductionMutation.mutate({
        cityId: selectedCity.id,
        unitType
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-2xl font-display font-semibold">Loading Game...</div>
          <div className="text-muted-foreground">Preparing the battlefield</div>
        </div>
      </div>
    );
  }

  if (!gameState || !currentPlayer || !currentCiv) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <Card className="p-8 text-center space-y-4">
          <div className="text-xl font-semibold">Game not found</div>
          <Button onClick={() => setLocation('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return to Main Menu
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="h-screen w-full flex flex-col">
        {/* Top Bar */}
        <div className="flex items-center justify-between p-4 border-b bg-card">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation('/')}
              data-testid="button-exit-game"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Exit
            </Button>
            
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: currentCiv.color }}
              >
                {currentCiv.name[0]}
              </div>
              <span className="font-display font-semibold">{currentCiv.name}</span>
            </div>

            <div className="text-sm text-muted-foreground">
              Turn <span className="font-mono tabular-nums font-semibold">{gameState.turnNumber}</span>
            </div>
          </div>

          <ResourceBar
            gold={currentPlayer.gold}
            science={currentPlayer.science}
            score={currentPlayer.score}
          />

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTechTreeOpen(true)}
              data-testid="button-tech-tree"
            >
              <FlaskConical className="w-4 h-4 mr-2" />
              Tech Tree
            </Button>
            
            <Button
              size="sm"
              onClick={() => endTurnMutation.mutate()}
              disabled={endTurnMutation.isPending}
              style={{ backgroundColor: currentCiv.color }}
              className="text-white"
              data-testid="button-end-turn"
            >
              End Turn
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Main Game Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Game Canvas */}
          <div className="flex-1">
            <HexCanvas
              tiles={gameState.tiles}
              units={gameState.units}
              cities={gameState.cities}
              selectedHex={selectedHex}
              selectedUnit={selectedUnit}
              validMoves={validMoves}
              onHexClick={handleHexClick}
              currentPlayerCiv={currentPlayer.civilizationType}
              civilizationColors={civColors}
            />
          </div>

          {/* Right Sidebar */}
          <div className="w-96 border-l bg-card overflow-y-auto">
            <div className="p-6 space-y-6">
              {selectedUnit && (
                <div>
                  <h3 className="text-lg font-display font-semibold mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Selected Unit
                  </h3>
                  <UnitCard
                    unit={selectedUnit}
                    isSelected={true}
                    civilizationColor={currentCiv.color}
                  />
                </div>
              )}

              {selectedCity && (
                <div>
                  <h3 className="text-lg font-display font-semibold mb-4">Selected City</h3>
                  <CityPanel
                    city={selectedCity}
                    unlockedTechs={currentPlayer.technologies}
                    onProduceUnit={handleProduceUnit}
                    civilizationColor={currentCiv.color}
                  />
                </div>
              )}

              {!selectedUnit && !selectedCity && (
                <Card className="p-6 text-center">
                  <Info className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Select a unit or city to view details
                  </p>
                </Card>
              )}

              {/* Player Units List */}
              <div>
                <h3 className="text-lg font-display font-semibold mb-4">Your Units</h3>
                <div className="space-y-3">
                  {gameState.units
                    .filter(u => u.playerId === currentPlayer.id)
                    .map(unit => (
                      <UnitCard
                        key={unit.id}
                        unit={unit}
                        isSelected={selectedUnit?.id === unit.id}
                        onClick={() => {
                          setSelectedUnit(unit);
                          setSelectedCity(null);
                          setSelectedHex({ q: unit.q, r: unit.r });
                        }}
                        civilizationColor={currentCiv.color}
                      />
                    ))}
                  
                  {gameState.units.filter(u => u.playerId === currentPlayer.id).length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No units yet
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tech Tree Modal */}
      <TechTree
        open={techTreeOpen}
        onClose={() => setTechTreeOpen(false)}
        unlockedTechs={currentPlayer.technologies}
        currentScience={currentPlayer.science}
        onResearch={researchTechMutation.mutate}
        civilizationColor={currentCiv.color}
      />

      {/* Combat Preview Modal */}
      {combatPreview && (
        <CombatPreview
          open={true}
          attacker={combatPreview.attacker}
          defender={combatPreview.defender}
          onConfirm={handleConfirmAttack}
          onCancel={() => setCombatPreview(null)}
          attackerColor={currentCiv.color}
          defenderColor={civColors[gameState.players.find(p => p.id === combatPreview.defender.playerId)?.civilizationType || 'imperius'] || '#gray'}
        />
      )}

      {/* Victory Screen */}
      {gameState.gameOver && gameState.winner && (
        <VictoryScreen
          open={true}
          victoryType={gameState.winner.victoryType}
          civilizationName={currentCiv.name}
          civilizationColor={currentCiv.color}
          finalScore={currentPlayer.score}
          turnNumber={gameState.turnNumber}
          onPlayAgain={() => setLocation('/select-civilization')}
          onMainMenu={() => setLocation('/')}
        />
      )}
    </>
  );
}
