import { useEffect, useRef, useState } from 'react';
import { HexTile, Unit, City, CivilizationType } from '@shared/schema';
import { hexToPixel, pixelToHex, drawHexagon, HEX_SIZE, hexEquals, HexCoord } from '@/lib/hexUtils';

interface HexCanvasProps {
  tiles: HexTile[];
  units: Unit[];
  cities: City[];
  selectedHex: HexCoord | null;
  selectedUnit: Unit | null;
  validMoves: HexCoord[];
  onHexClick: (hex: HexCoord) => void;
  currentPlayerCiv: CivilizationType;
  civilizationColors: Record<CivilizationType, string>;
}

const TERRAIN_COLORS: Record<string, string> = {
  water: '#3b82f6',
  grass: '#84cc16',
  forest: '#22c55e',
  mountain: '#78716c'
};

export function HexCanvas({
  tiles,
  units,
  cities,
  selectedHex,
  selectedUnit,
  validMoves,
  onHexClick,
  currentPlayerCiv,
  civilizationColors
}: HexCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredHex, setHoveredHex] = useState<HexCoord | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Calculate canvas dimensions based on tiles
  const getCanvasDimensions = () => {
    if (tiles.length === 0) return { width: 800, height: 600 };
    
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    tiles.forEach(tile => {
      const pixel = hexToPixel({ q: tile.q, r: tile.r });
      minX = Math.min(minX, pixel.x);
      maxX = Math.max(maxX, pixel.x);
      minY = Math.min(minY, pixel.y);
      maxY = Math.max(maxY, pixel.y);
    });

    const padding = HEX_SIZE * 3;
    return {
      width: Math.ceil(maxX - minX + padding * 2),
      height: Math.ceil(maxY - minY + padding * 2),
      offsetX: -minX + padding,
      offsetY: -minY + padding
    };
  };

  const dimensions = getCanvasDimensions();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(dimensions.offsetX + offset.x, dimensions.offsetY + offset.y);

    // Draw tiles
    tiles.forEach(tile => {
      const pixel = hexToPixel({ q: tile.q, r: tile.r });
      const isHovered = hoveredHex && hexEquals(tile, hoveredHex);
      const isSelected = selectedHex && hexEquals(tile, selectedHex);
      const isValidMove = validMoves.some(move => hexEquals(move, tile));

      // Fill color
      let fillColor = TERRAIN_COLORS[tile.terrain];
      
      // Fog of war
      if (!tile.explored) {
        fillColor = 'rgba(0, 0, 0, 0.6)';
      }

      // Stroke color
      let strokeColor = 'rgba(255, 255, 255, 0.3)';
      let strokeWidth = 2;

      if (isSelected) {
        strokeColor = civilizationColors[currentPlayerCiv];
        strokeWidth = 4;
      } else if (isValidMove) {
        strokeColor = 'rgba(255, 255, 255, 0.8)';
        strokeWidth = 3;
        ctx.setLineDash([5, 5]);
      } else if (isHovered) {
        strokeColor = 'rgba(255, 255, 255, 0.6)';
        strokeWidth = 3;
      }

      drawHexagon(ctx, pixel, HEX_SIZE, fillColor, strokeColor, strokeWidth);
      ctx.setLineDash([]);

      // Draw terrain patterns for explored tiles
      if (tile.explored) {
        ctx.save();
        ctx.translate(pixel.x, pixel.y);
        
        if (tile.terrain === 'forest') {
          // Draw small dots pattern
          ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
          for (let i = 0; i < 3; i++) {
            const angle = (Math.PI * 2 / 3) * i;
            const x = Math.cos(angle) * HEX_SIZE * 0.4;
            const y = Math.sin(angle) * HEX_SIZE * 0.4;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (tile.terrain === 'mountain') {
          // Draw triangle pattern
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -HEX_SIZE * 0.3);
          ctx.lineTo(-HEX_SIZE * 0.25, HEX_SIZE * 0.2);
          ctx.lineTo(HEX_SIZE * 0.25, HEX_SIZE * 0.2);
          ctx.closePath();
          ctx.stroke();
        }
        
        ctx.restore();
      }
    });

    // Draw cities
    cities.forEach(city => {
      const tile = tiles.find(t => t.q === city.q && t.r === city.r);
      if (!tile?.explored) return;

      const pixel = hexToPixel({ q: city.q, r: city.r });
      
      // Draw city square
      const citySize = HEX_SIZE * 0.6;
      ctx.fillStyle = civilizationColors[currentPlayerCiv];
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      
      ctx.fillRect(
        pixel.x - citySize / 2,
        pixel.y - citySize / 2,
        citySize,
        citySize
      );
      ctx.strokeRect(
        pixel.x - citySize / 2,
        pixel.y - citySize / 2,
        citySize,
        citySize
      );

      // Draw city name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(city.name, pixel.x, pixel.y + citySize / 2 + 4);
    });

    // Draw units
    units.forEach(unit => {
      const tile = tiles.find(t => t.q === unit.q && t.r === unit.r);
      if (!tile?.explored) return;

      const pixel = hexToPixel({ q: unit.q, r: unit.r });
      const isSelected = selectedUnit?.id === unit.id;

      // Draw unit circle
      const unitRadius = HEX_SIZE * 0.4;
      ctx.fillStyle = civilizationColors[currentPlayerCiv];
      ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = isSelected ? 3 : 2;
      
      ctx.beginPath();
      ctx.arc(pixel.x, pixel.y, unitRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Draw unit type letter
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const letter = unit.type[0].toUpperCase();
      ctx.fillText(letter, pixel.x, pixel.y);

      // Draw health bar
      const healthPercent = unit.health / unit.maxHealth;
      const barWidth = unitRadius * 2;
      const barHeight = 3;
      const barY = pixel.y + unitRadius + 4;
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(pixel.x - barWidth / 2, barY, barWidth, barHeight);
      
      ctx.fillStyle = healthPercent > 0.5 ? '#22c55e' : healthPercent > 0.25 ? '#eab308' : '#ef4444';
      ctx.fillRect(pixel.x - barWidth / 2, barY, barWidth * healthPercent, barHeight);
    });

    ctx.restore();
  }, [tiles, units, cities, selectedHex, selectedUnit, validMoves, hoveredHex, offset, dimensions, currentPlayerCiv, civilizationColors]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      setOffset({ x: offset.x + dx, y: offset.y + dy });
      setDragStart({ x: e.clientX, y: e.clientY });
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - dimensions.offsetX - offset.x;
    const y = e.clientY - rect.top - dimensions.offsetY - offset.y;
    
    const hex = pixelToHex({ x, y });
    const tile = tiles.find(t => hexEquals(t, hex));
    
    if (tile) {
      setHoveredHex(hex);
    } else {
      setHoveredHex(null);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button === 2 || e.shiftKey) { // Right click or shift+click for panning
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - dimensions.offsetX - offset.x;
    const y = e.clientY - rect.top - dimensions.offsetY - offset.y;
    
    const hex = pixelToHex({ x, y });
    const tile = tiles.find(t => hexEquals(t, hex));
    
    if (tile) {
      onHexClick(hex);
    }
  };

  return (
    <div className="relative w-full h-full bg-background overflow-hidden">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
        className="cursor-pointer"
        data-testid="game-canvas"
      />
      <div className="absolute bottom-4 right-4 text-xs text-muted-foreground bg-card/80 backdrop-blur-sm px-3 py-2 rounded-md border">
        Right-click or Shift+Click to pan
      </div>
    </div>
  );
}
