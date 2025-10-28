import { useState } from 'react';
import { useLocation } from 'wouter';
import { CIVILIZATIONS, CivilizationType } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { CivilizationCard } from '@/components/CivilizationCard';
import { ArrowLeft, Play } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

export default function CivilizationSelection() {
  const [, setLocation] = useLocation();
  const [selectedCiv, setSelectedCiv] = useState<CivilizationType | null>(null);

  const createGameMutation = useMutation({
    mutationFn: async (civilization: CivilizationType) => {
      const response = await apiRequest('POST', '/api/game/create', {
        playerCivilization: civilization,
        mapSize: 'medium',
        numAIPlayers: 2
      });
      return response;
    },
    onSuccess: (data: { gameId: string }) => {
      setLocation(`/game/${data.gameId}`);
    }
  });

  const handleStartGame = () => {
    if (selectedCiv) {
      createGameMutation.mutate(selectedCiv);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-display font-bold">Choose Your Civilization</h1>
            <p className="text-muted-foreground mt-2">
              Each civilization has unique strengths and starting bonuses
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation('/')}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        {/* Civilization Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CIVILIZATIONS.map(civ => (
            <CivilizationCard
              key={civ.id}
              civilization={civ}
              isSelected={selectedCiv === civ.id}
              onSelect={() => setSelectedCiv(civ.id)}
            />
          ))}
        </div>

        {/* Start Button */}
        <div className="flex justify-center pt-4">
          <Button
            size="lg"
            onClick={handleStartGame}
            disabled={!selectedCiv || createGameMutation.isPending}
            className="text-lg px-12"
            data-testid="button-start-game"
          >
            {createGameMutation.isPending ? (
              'Creating Game...'
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Start Game
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
