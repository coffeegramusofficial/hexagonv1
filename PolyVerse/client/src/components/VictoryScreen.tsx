import { VictoryType } from '@shared/schema';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Trophy, Swords, FlaskConical, Star } from 'lucide-react';

interface VictoryScreenProps {
  open: boolean;
  victoryType: VictoryType;
  civilizationName: string;
  civilizationColor: string;
  finalScore: number;
  turnNumber: number;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export function VictoryScreen({
  open,
  victoryType,
  civilizationName,
  civilizationColor,
  finalScore,
  turnNumber,
  onPlayAgain,
  onMainMenu
}: VictoryScreenProps) {
  const getVictoryIcon = () => {
    switch (victoryType) {
      case 'domination':
        return <Swords className="w-32 h-32" style={{ color: civilizationColor }} />;
      case 'technology':
        return <FlaskConical className="w-32 h-32" style={{ color: civilizationColor }} />;
      case 'score':
        return <Star className="w-32 h-32" style={{ color: civilizationColor }} />;
    }
  };

  const getVictoryTitle = () => {
    switch (victoryType) {
      case 'domination':
        return 'Domination Victory!';
      case 'technology':
        return 'Technology Victory!';
      case 'score':
        return 'Score Victory!';
    }
  };

  const getVictoryDescription = () => {
    switch (victoryType) {
      case 'domination':
        return 'You have conquered all rival civilizations!';
      case 'technology':
        return 'Your civilization has achieved technological supremacy!';
      case 'score':
        return 'Your civilization has achieved the highest score!';
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-5xl font-display font-bold text-center" style={{ color: civilizationColor }}>
            Victory!
          </DialogTitle>
        </DialogHeader>

        <div className="py-8 space-y-8">
          <div className="flex justify-center">
            {getVictoryIcon()}
          </div>

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-display font-bold">{getVictoryTitle()}</h2>
            <p className="text-lg text-muted-foreground">{getVictoryDescription()}</p>
            <p className="text-xl font-semibold" style={{ color: civilizationColor }}>
              {civilizationName} Empire Triumphant
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="p-4 bg-card border rounded-lg text-center">
              <div className="text-sm text-muted-foreground mb-1">Final Score</div>
              <div className="text-3xl font-bold font-display" style={{ color: civilizationColor }}>
                {finalScore}
              </div>
            </div>
            <div className="p-4 bg-card border rounded-lg text-center">
              <div className="text-sm text-muted-foreground mb-1">Turns</div>
              <div className="text-3xl font-bold font-display" style={{ color: civilizationColor }}>
                {turnNumber}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 max-w-sm mx-auto">
            <Button
              size="lg"
              onClick={onPlayAgain}
              style={{ backgroundColor: civilizationColor }}
              className="text-white w-full"
              data-testid="button-play-again"
            >
              <Trophy className="w-5 h-5 mr-2" />
              Play Again
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onMainMenu}
              className="w-full"
              data-testid="button-main-menu"
            >
              Main Menu
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
