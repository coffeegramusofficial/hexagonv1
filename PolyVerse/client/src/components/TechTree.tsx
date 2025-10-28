import { Technology, TECHNOLOGIES, TechnologyId } from '@shared/schema';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FlaskConical, Lock, Check } from 'lucide-react';

interface TechTreeProps {
  open: boolean;
  onClose: () => void;
  unlockedTechs: TechnologyId[];
  currentScience: number;
  onResearch: (techId: TechnologyId) => void;
  civilizationColor: string;
}

export function TechTree({
  open,
  onClose,
  unlockedTechs,
  currentScience,
  onResearch,
  civilizationColor
}: TechTreeProps) {
  const canResearch = (tech: Technology): boolean => {
    if (unlockedTechs.includes(tech.id)) return false;
    if (tech.prerequisites.length === 0) return true;
    return tech.prerequisites.every(prereq => unlockedTechs.includes(prereq));
  };

  const isUnlocked = (techId: TechnologyId): boolean => {
    return unlockedTechs.includes(techId);
  };

  const canAfford = (tech: Technology): boolean => {
    return currentScience >= tech.cost;
  };

  // Group technologies by tier (based on prerequisites depth)
  const getTier = (tech: Technology): number => {
    if (tech.prerequisites.length === 0) return 0;
    const prereqTiers = tech.prerequisites.map(prereqId => {
      const prereqTech = TECHNOLOGIES.find(t => t.id === prereqId);
      return prereqTech ? getTier(prereqTech) : 0;
    });
    return Math.max(...prereqTiers) + 1;
  };

  const techsByTier = TECHNOLOGIES.reduce((acc, tech) => {
    const tier = getTier(tech);
    if (!acc[tier]) acc[tier] = [];
    acc[tier].push(tech);
    return acc;
  }, {} as Record<number, Technology[]>);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-5xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display flex items-center gap-2">
            <FlaskConical className="w-6 h-6" />
            Technology Tree
          </DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <div className="flex items-center gap-2 mb-6 p-4 bg-muted rounded-lg">
            <FlaskConical className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Available Science:</span>
            <span className="font-mono font-semibold text-lg">{currentScience}</span>
          </div>

          <div className="space-y-8">
            {Object.keys(techsByTier).sort((a, b) => Number(a) - Number(b)).map(tier => (
              <div key={tier}>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
                  Tier {Number(tier) + 1}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {techsByTier[Number(tier)].map(tech => {
                    const unlocked = isUnlocked(tech.id);
                    const researching = canResearch(tech);
                    const affordable = canAfford(tech);

                    return (
                      <Card
                        key={tech.id}
                        className={`p-4 ${unlocked ? 'bg-muted/50' : researching ? '' : 'opacity-40'}`}
                        data-testid={`tech-${tech.id}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div
                              className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor: unlocked ? civilizationColor : researching ? civilizationColor + '40' : '#9ca3af40'
                              }}
                            >
                              {unlocked ? (
                                <Check className="w-6 h-6 text-white" />
                              ) : researching ? (
                                <FlaskConical className="w-6 h-6" style={{ color: civilizationColor }} />
                              ) : (
                                <Lock className="w-6 h-6 text-muted-foreground" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-sm truncate">{tech.name}</h4>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                {tech.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs">
                              <FlaskConical className="w-3 h-3 text-muted-foreground" />
                              <span className="font-mono tabular-nums font-semibold">{tech.cost}</span>
                            </div>

                            {!unlocked && researching && (
                              <Button
                                size="sm"
                                onClick={() => onResearch(tech.id)}
                                disabled={!affordable}
                                style={affordable ? { backgroundColor: civilizationColor } : undefined}
                                className={affordable ? 'text-white' : ''}
                                data-testid={`button-research-${tech.id}`}
                              >
                                Research
                              </Button>
                            )}

                            {unlocked && (
                              <span className="text-xs font-medium text-green-600 dark:text-green-400">
                                Unlocked
                              </span>
                            )}
                          </div>

                          {tech.prerequisites.length > 0 && (
                            <div className="text-xs text-muted-foreground pt-2 border-t">
                              Requires: {tech.prerequisites.map(prereq => {
                                const prereqTech = TECHNOLOGIES.find(t => t.id === prereq);
                                return prereqTech?.name;
                              }).join(', ')}
                            </div>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
