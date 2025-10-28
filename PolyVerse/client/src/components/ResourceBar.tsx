import { Coins, FlaskConical, Trophy } from 'lucide-react';

interface ResourceBarProps {
  gold: number;
  science: number;
  score: number;
}

export function ResourceBar({ gold, science, score }: ResourceBarProps) {
  return (
    <div className="flex items-center gap-6 px-4 py-2 bg-card border rounded-lg" data-testid="resource-bar">
      <div className="flex items-center gap-2">
        <Coins className="w-5 h-5 text-yellow-600 dark:text-yellow-500" />
        <span className="font-mono tabular-nums font-semibold">{gold}</span>
      </div>
      <div className="flex items-center gap-2">
        <FlaskConical className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <span className="font-mono tabular-nums font-semibold">{science}</span>
      </div>
      <div className="flex items-center gap-2">
        <Trophy className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        <span className="font-mono tabular-nums font-semibold">{score}</span>
      </div>
    </div>
  );
}
