/**
 * A character sprite.
 *
 * Two-frame clips stack the frames and let CSS toggle opacity with `steps(1)`,
 * so a walking or typing character animates without a React tick per frame.
 */

import { useMemo } from 'react';
import type { AgentClip, AgentRecord } from './types';
import { characterColorsForAgent } from './palette';
import {
  FRAMES,
  clipSprite,
  frameRects,
  isLyingClip,
  overlayRects,
} from './sprites';
import type { PixelRect } from './sprites';

interface PixelCharacterProps {
  agent: AgentRecord;
  clip: AgentClip;
  /** Integer scale keeps every pixel square. */
  scale: number;
  className?: string;
}

function Rects({ rects }: { rects: PixelRect[] }) {
  return (
    <>
      {rects.map((rect, index) => (
        <rect
          key={`${rect.x}-${rect.y}-${index}`}
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          fill={rect.fill}
        />
      ))}
    </>
  );
}

function Accessory({
  accessory,
  colors,
  lying,
}: {
  accessory: string;
  colors: ReturnType<typeof characterColorsForAgent>;
  lying: boolean;
}) {
  if (lying || accessory === 'none') return null;
  if (accessory === 'headphones') {
    return (
      <>
        <rect x={4} y={1} width={4} height={1} fill={colors.accent} />
        <rect x={2} y={3} width={1} height={3} fill={colors.accent} />
        <rect x={9} y={3} width={1} height={3} fill={colors.accent} />
        <rect x={2} y={3} width={2} height={3} fill={colors.shirtShadow} />
        <rect x={8} y={3} width={2} height={3} fill={colors.shirtShadow} />
      </>
    );
  }
  return (
    <>
      <rect x={3} y={4} width={3} height={1} fill={colors.paper} />
      <rect x={6} y={5} width={2} height={1} fill={colors.paper} />
      <rect x={8} y={4} width={2} height={1} fill={colors.paper} />
      <rect x={3} y={5} width={1} height={1} fill={colors.paper} />
      <rect x={9} y={5} width={1} height={1} fill={colors.paper} />
    </>
  );
}

export default function PixelCharacter({ agent, clip, scale, className = '' }: PixelCharacterProps) {
  const colors = useMemo(() => characterColorsForAgent(agent), [agent]);
  const sprite = clipSprite(clip);
  const frameA = FRAMES[sprite.frames[0]];
  const frameB = sprite.frames[1] ? FRAMES[sprite.frames[1]] : undefined;
  const rectsA = useMemo(() => frameRects(frameA, colors), [frameA, colors]);
  const rectsB = useMemo(() => (frameB ? frameRects(frameB, colors) : []), [frameB, colors]);
  const overlay = useMemo(() => overlayRects(sprite.overlay, colors), [sprite.overlay, colors]);
  const lying = isLyingClip(clip);
  const width = frameA.width * scale;
  const height = frameA.height * scale;
  const duration = sprite.fps > 0 ? `${(1 / sprite.fps).toFixed(3)}s` : undefined;

  const drawFrame = (rects: PixelRect[], second: boolean) => (
    <svg
      className={`agent-sprite-frame${second ? ' agent-sprite-frame--b' : ''}`}
      width={width}
      height={height}
      viewBox={`0 0 ${frameA.width} ${frameA.height}`}
      style={second && duration ? { animationDuration: duration } : undefined}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <Rects rects={rects} />
      <Rects rects={overlay} />
      <Accessory accessory={colors.accessory} colors={colors} lying={lying} />
    </svg>
  );

  return (
    <span
      className={`agent-sprite ${className}`.trim()}
      style={{ width, height }}
      aria-hidden="true"
    >
      {drawFrame(rectsA, false)}
      {frameB ? drawFrame(rectsB, true) : null}
    </span>
  );
}