import { City, UNIT_TEMPLATES, UnitType, TechnologyId } from '@shared/schema';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Hammer, Building2 } from 'lucide-react';
import { UnitTemplateCard } from './UnitCard';

interface CityPanelProps {
  city: City;
  unlockedTechs: TechnologyId[];
  onProduceUnit: (unitType: UnitType) => void;
  civilizationColor: string;
}

export function CityPanel({ city, unlockedTechs, onProduceUnit, civilizationColor }: CityPanelProps) {
  const canProduceUnit = (template: typeof UNIT_TEMPLATES[number]): boolean => {
    if (template.requiredTech) {
      return unlockedTechs.includes(template.requiredTech);
    }
    return true;
  };

  const availableUnits = UNIT_TEMPLATES.filter(canProduceUnit);

  return (
    <div className="space-y-4" data-testid="city-panel">
      <Card className="p-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-md flex items-center justify-center text-white"
              style={{ backgroundColor: civilizationColor }}
            >
              <Building2 className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-lg">{city.name}</h3>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  <span className="font-mono tabular-nums">{city.population}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Hammer className="w-4 h-4" />
                  <span className="font-mono tabular-nums">{city.production}</span>
                </div>
              </div>
            </div>
          </div>

          {city.currentProduction && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">Producing:</span>
                <span className="font-semibold">
                  {UNIT_TEMPLATES.find(t => t.type === city.currentProduction?.unitType)?.name}
                </span>
              </div>
              <div className="w-full bg-background rounded-full h-2 overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${Math.min((city.currentProduction.progress / (UNIT_TEMPLATES.find(t => t.type === city.currentProduction?.unitType)?.cost || 1)) * 100, 100)}%`,
                    backgroundColor: civilizationColor
                  }}
                />
              </div>
              <div className="text-xs text-muted-foreground text-right mt-1">
                {city.currentProduction.progress} / {UNIT_TEMPLATES.find(t => t.type === city.currentProduction?.unitType)?.cost}
              </div>
            </div>
          )}
        </div>
      </Card>

      <div>
        <h4 className="text-sm font-semibold mb-3">Available Units</h4>
        <div className="grid grid-cols-1 gap-3">
          {availableUnits.map(template => (
            <UnitTemplateCard
              key={template.type}
              template={template}
              canProduce={true}
              onClick={() => onProduceUnit(template.type)}
              civilizationColor={civilizationColor}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
