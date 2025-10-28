import { Unit, UNIT_TEMPLATES } from '@shared/schema';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Swords, Shield, Heart, TrendingUp } from 'lucide-react';

interface CombatPreviewProps {
  open: boolean;
  attacker: Unit | null;
  defender: Unit | null;
  onConfirm: () => void;
  onCancel: () => void;
  attackerColor: string;
  defenderColor: string;
}

export function CombatPreview({
  open,
  attacker,
  defender,
  onConfirm,
  onCancel,
  attackerColor,
  defenderColor
}: CombatPreviewProps) {
  if (!attacker || !defender) return null;

  const attackerTemplate = UNIT_TEMPLATES.find(t => t.type === attacker.type);
  const defenderTemplate = UNIT_TEMPLATES.find(t => t.type === defender.type);

  if (!attackerTemplate || !defenderTemplate) return null;

  // Simple combat calculation for preview
  const attackerStrength = attacker.attack + attacker.health / 2;
  const defenderStrength = defender.defense + defender.health / 2;
  const totalStrength = attackerStrength + defenderStrength;
  const attackerWinChance = Math.round((attackerStrength / totalStrength) * 100);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display flex items-center gap-2">
            <Swords className="w-6 h-6" />
            Combat Preview
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Attacker */}
            <div className="space-y-3">
              <div className="text-center">
                <div
                  className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white font-bold text-2xl mb-2"
                  style={{ backgroundColor: attackerColor }}
                >
                  {attackerTemplate.name[0]}
                </div>
                <h4 className="font-semibold">{attackerTemplate.name}</h4>
                <p className="text-xs text-muted-foreground">Attacker</p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Swords className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Attack</span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold">{attacker.attack}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Defense</span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold">{attacker.defense}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Heart className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Health</span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold">{attacker.health}/{attacker.maxHealth}</span>
                </div>
              </div>
            </div>

            {/* Defender */}
            <div className="space-y-3">
              <div className="text-center">
                <div
                  className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white font-bold text-2xl mb-2"
                  style={{ backgroundColor: defenderColor }}
                >
                  {defenderTemplate.name[0]}
                </div>
                <h4 className="font-semibold">{defenderTemplate.name}</h4>
                <p className="text-xs text-muted-foreground">Defender</p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Swords className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Attack</span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold">{defender.attack}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Defense</span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold">{defender.defense}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Heart className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Health</span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold">{defender.health}/{defender.maxHealth}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-muted rounded-lg text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Victory Chance</span>
            </div>
            <div className="text-4xl font-bold font-display" style={{ color: attackerColor }}>
              {attackerWinChance}%
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCancel} data-testid="button-cancel-attack">
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            style={{ backgroundColor: attackerColor }}
            className="text-white"
            data-testid="button-confirm-attack"
          >
            <Swords className="w-4 h-4 mr-2" />
            Attack
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
