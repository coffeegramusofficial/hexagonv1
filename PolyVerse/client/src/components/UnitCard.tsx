import { Unit, UnitTemplate, UNIT_TEMPLATES } from '@shared/schema';
import { Card } from '@/components/ui/card';
import { Swords, Shield, Footprints, Heart } from 'lucide-react';

interface UnitCardProps {
  unit: Unit;
  isSelected?: boolean;
  onClick?: () => void;
  civilizationColor: string;
}

interface UnitTemplateCardProps {
  template: UnitTemplate;
  canProduce: boolean;
  onClick: () => void;
  civilizationColor: string;
}

export function UnitCard({ unit, isSelected, onClick, civilizationColor }: UnitCardProps) {
  const template = UNIT_TEMPLATES.find(t => t.type === unit.type);
  if (!template) return null;

  return (
    <Card
      onClick={onClick}
      className={`p-4 ${onClick ? 'cursor-pointer hover-elevate' : ''} ${isSelected ? 'border-2' : ''}`}
      style={{ borderColor: isSelected ? civilizationColor : undefined }}
      data-testid={`unit-${unit.id}`}
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
            style={{ backgroundColor: civilizationColor }}
          >
            {template.name[0]}
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm">{template.name}</h4>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${(unit.health / unit.maxHealth) * 100}%`,
                    backgroundColor: civilizationColor
                  }}
                />
              </div>
              <span className="text-xs font-mono tabular-nums text-muted-foreground">
                {unit.health}/{unit.maxHealth}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Swords className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono tabular-nums">{unit.attack}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono tabular-nums">{unit.defense}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Footprints className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono tabular-nums">{unit.movement}/{unit.maxMovement}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Heart className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono tabular-nums">{unit.health}</span>
          </div>
        </div>

        {unit.hasActed && (
          <div className="text-xs text-muted-foreground text-center py-1 bg-muted rounded-md">
            Already acted this turn
          </div>
        )}
      </div>
    </Card>
  );
}

export function UnitTemplateCard({ template, canProduce, onClick, civilizationColor }: UnitTemplateCardProps) {
  return (
    <Card
      onClick={canProduce ? onClick : undefined}
      className={`p-4 ${canProduce ? 'cursor-pointer hover-elevate' : 'opacity-50 cursor-not-allowed'}`}
      data-testid={`unit-template-${template.type}`}
    >
      <div className="space-y-3">
        <div className="flex flex-col items-center gap-2">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto"
            style={{ backgroundColor: canProduce ? civilizationColor : '#9ca3af' }}
          >
            {template.name[0]}
          </div>
          <h4 className="font-semibold">{template.name}</h4>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Swords className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono tabular-nums">{template.attack}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono tabular-nums">{template.defense}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Footprints className="w-3 h-3 text-muted-foreground" />
            <span className="font-mono tabular-nums">{template.movement}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Cost:</span>
            <span className="font-mono tabular-nums font-semibold">{template.cost}</span>
          </div>
        </div>

        {template.requiredTech && (
          <div className="text-xs text-muted-foreground text-center py-1 bg-muted rounded-md">
            Requires: {template.requiredTech}
          </div>
        )}
      </div>
    </Card>
  );
}
