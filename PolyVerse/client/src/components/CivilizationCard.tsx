import { Civilization } from '@shared/schema';
import { Card } from '@/components/ui/card';
import { Check } from 'lucide-react';

interface CivilizationCardProps {
  civilization: Civilization;
  isSelected: boolean;
  onSelect: () => void;
}

export function CivilizationCard({ civilization, isSelected, onSelect }: CivilizationCardProps) {
  return (
    <Card
      onClick={onSelect}
      className={`
        relative p-6 cursor-pointer transition-all duration-200 hover-elevate
        ${isSelected ? 'border-4' : 'border-2'}
      `}
      style={{
        borderColor: isSelected ? civilization.color : undefined
      }}
      data-testid={`civ-card-${civilization.id}`}
    >
      {isSelected && (
        <div
          className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ backgroundColor: civilization.color }}
        >
          <Check className="w-4 h-4 text-white" />
        </div>
      )}

      <div className="flex flex-col items-center gap-4">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center text-white font-display text-3xl font-bold"
          style={{ backgroundColor: civilization.color }}
        >
          {civilization.name[0]}
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-xl font-display font-semibold">{civilization.name}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {civilization.description}
          </p>
          <div
            className="inline-block px-3 py-1 rounded-md text-xs font-medium text-white mt-2"
            style={{ backgroundColor: civilization.color }}
          >
            {civilization.startingBonus}
          </div>
        </div>
      </div>
    </Card>
  );
}
