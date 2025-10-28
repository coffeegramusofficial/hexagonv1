import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Hexagon, Play, Settings } from 'lucide-react';

export default function MainMenu() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/20">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l25.98 15v30L30 60 4.02 45V15z' fill='none' stroke='%23000' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      <Card className="relative max-w-md w-full p-8 space-y-8">
        {/* Logo */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <Hexagon className="w-24 h-24 text-primary" strokeWidth={2} />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl font-display font-bold text-primary">H</span>
              </div>
            </div>
          </div>
          <div>
            <h1 className="text-6xl font-display font-bold tracking-tight">Hexadom</h1>
            <p className="text-muted-foreground mt-2">
              A Minimalistic 4X Strategy Game
            </p>
          </div>
        </div>

        {/* Menu Buttons */}
        <div className="space-y-4">
          <Button
            size="lg"
            className="w-full text-lg"
            onClick={() => setLocation('/select-civilization')}
            data-testid="button-new-game"
          >
            <Play className="w-5 h-5 mr-2" />
            New Game
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="w-full text-lg"
            disabled
            data-testid="button-settings"
          >
            <Settings className="w-5 h-5 mr-2" />
            Settings
          </Button>
        </div>

        {/* Credits */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Explore • Expand • Exploit • Exterminate</p>
        </div>
      </Card>
    </div>
  );
}
