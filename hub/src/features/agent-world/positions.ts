/**
 * Where a character stands inside a room, by clip.
 *
 * These are percentages so the same rules work at every building width. CSS
 * transitions animate between them.
 */

import type { AgentClip, BuildingKind } from './types';

export interface Spot {
  left: string;
  bottom: string;
}

export function spotForClip(kind: BuildingKind, clip: AgentClip): Spot {
  if (kind === 'apartment') {
    switch (clip) {
      case 'sleep':
        return { left: '20%', bottom: '13%' };
      case 'computer':
      case 'type':
      case 'code':
      case 'monitor':
      case 'notes':
      case 'think':
      case 'wait':
      case 'read':
        return { left: '76%', bottom: '20%' };
      case 'coffee':
        return { left: '30%', bottom: '20%' };
      case 'collaborate':
        return { left: '48%', bottom: '20%' };
      default:
        return { left: '46%', bottom: '20%' };
    }
  }
  switch (clip) {
    case 'collaborate':
    case 'coffee':
      return { left: '72%', bottom: '18%' };
    case 'walk':
      return { left: '50%', bottom: '18%' };
    default:
      return { left: '54%', bottom: '19%' };
  }
}