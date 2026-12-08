/**
 * Hand-authored pixel sprites.
 *
 * Each frame is a grid of palette keys. The renderer merges horizontal runs of
 * the same key into one `<rect>`, which keeps the SVG small while preserving
 * crisp, nearest-neighbour pixel edges at every scale.
 */

import type { AgentClip } from './types';
import type { CharacterColors } from './palette';

export type SpriteKey = 'stand' | 'sit' | 'typeA' | 'typeB' | 'walkA' | 'walkB' | 'sleep';

export interface SpriteFrame {
  width: number;
  height: number;
  rows: string[];
  /** Lying sprites anchor differently from standing sprites. */
  lying?: boolean;
}

export const FRAMES: Record<SpriteKey, SpriteFrame> = {
  stand: {
    width: 12,
    height: 18,
    rows: [
      '............',
      '....hhhh....',
      '...hhhhhh...',
      '..hhssssHh..',
      '..hssssssH..',
      '..hsessesh..',
      '..hssssssh..',
      '...hssssh...',
      '....ssss....',
      '...cccccc...',
      '..cccccccc..',
      '.sccccccccs.',
      '.sccccccccs.',
      '..cccccccc..',
      '..pppppppp..',
      '..ppp..ppp..',
      '..ppp..ppp..',
      '.bbb....bbb.',
    ],
  },
  sit: {
    width: 12,
    height: 18,
    rows: [
      '............',
      '....hhhh....',
      '...hhhhhh...',
      '..hhssssHh..',
      '..hssssssH..',
      '..hsessesh..',
      '..hssssssh..',
      '...hssssh...',
      '....ssss....',
      '...cccccc...',
      '..cccccccc..',
      '.sccccccccs.',
      '.sccccccccs.',
      '..cccccccc..',
      '..ppppppp...',
      '..pppppppp..',
      '..pppppppp..',
      '...bbbbbb...',
    ],
  },
  typeA: {
    width: 12,
    height: 18,
    rows: [
      '............',
      '....hhhh....',
      '...hhhhhh...',
      '..hhssssHh..',
      '..hssssssH..',
      '..hsessesh..',
      '..hssssssh..',
      '...hssssh...',
      '....ssss....',
      '...cccccc...',
      '..cccccccc..',
      '..ccccccccs.',
      '..ccccccccss',
      '..cccccccc..',
      '..pppppppp..',
      '..pppppppp..',
      '...bbbbbb...',
      '............',
    ],
  },
  typeB: {
    width: 12,
    height: 18,
    rows: [
      '............',
      '....hhhh....',
      '...hhhhhh...',
      '..hhssssHh..',
      '..hssssssH..',
      '..hsessesh..',
      '..hssssssh..',
      '...hssssh...',
      '....ssss....',
      '...cccccc...',
      '..cccccccc..',
      '..ccccccccss',
      '..ccccccccs.',
      '..cccccccc..',
      '..pppppppp..',
      '..pppppppp..',
      '...bbbbbb...',
      '............',
    ],
  },
  walkA: {
    width: 12,
    height: 18,
    rows: [
      '............',
      '....hhhh....',
      '...hhhhhh...',
      '..hhssssHh..',
      '..hssssssH..',
      '..hsessesh..',
      '..hssssssh..',
      '...hssssh...',
      '....ssss....',
      '...cccccc...',
      '..cccccccc..',
      '.sccccccccs.',
      '.sccccccccs.',
      '..cccccccc..',
      '..pppppppp..',
      '..ppp..ppp..',
      '.ppp....ppp.',
      'bbb......bbb',
    ],
  },
  walkB: {
    width: 12,
    height: 18,
    rows: [
      '............',
      '....hhhh....',
      '...hhhhhh...',
      '..hhssssHh..',
      '..hssssssH..',
      '..hsessesh..',
      '..hssssssh..',
      '...hssssh...',
      '....ssss....',
      '...cccccc...',
      '..cccccccc..',
      '.sccccccccs.',
      '.sccccccccs.',
      '..cccccccc..',
      '..pppppppp..',
      '..ppp..ppp..',
      '..ppp..ppp..',
      '.bbb....bbb.',
    ],
  },
  sleep: {
    width: 18,
    height: 10,
    lying: true,
    rows: [
      '..................',
      '....hhhhhhhhhh....',
      '...hhhhhhhhhhhh...',
      '..hssssssssssssh..',
      '..hsseesssseessh..',
      '..hssssssssssssh..',
      '...ssssssssssss...',
      '....cccccccccc....',
      '....pppppppppp....',
      '....bbbbbbbbbb....',
    ],
  },
};

const KEY_TO_COLOR: Record<string, keyof CharacterColors> = {
  h: 'hair',
  H: 'hairShadow',
  s: 'skin',
  S: 'skinShadow',
  e: 'eye',
  c: 'shirt',
  C: 'shirtShadow',
  p: 'pants',
  P: 'pantsShadow',
  b: 'shoes',
  a: 'accent',
  w: 'paper',
  k: 'ink',
};

export type SpriteOverlay = 'mug' | 'book' | 'notebook' | 'thought' | 'bubble' | 'none';

export interface ClipSprite {
  frames: [SpriteKey] | [SpriteKey, SpriteKey];
  overlay: SpriteOverlay;
  /** Frames per second for the two-frame clips. */
  fps: number;
}

export const CLIP_SPRITES: Record<AgentClip, ClipSprite> = {
  sleep: { frames: ['sleep'], overlay: 'none', fps: 0 },
  sit: { frames: ['sit'], overlay: 'none', fps: 0 },
  read: { frames: ['sit'], overlay: 'book', fps: 0 },
  relax: { frames: ['sit'], overlay: 'none', fps: 0 },
  computer: { frames: ['typeA', 'typeB'], overlay: 'none', fps: 3 },
  coffee: { frames: ['stand'], overlay: 'mug', fps: 0 },
  walk: { frames: ['walkA', 'walkB'], overlay: 'none', fps: 5 },
  type: { frames: ['typeA', 'typeB'], overlay: 'none', fps: 5 },
  code: { frames: ['typeA', 'typeB'], overlay: 'none', fps: 6 },
  think: { frames: ['sit'], overlay: 'thought', fps: 0 },
  monitor: { frames: ['sit'], overlay: 'none', fps: 0 },
  notes: { frames: ['sit'], overlay: 'notebook', fps: 0 },
  wait: { frames: ['sit'], overlay: 'thought', fps: 0 },
  collaborate: { frames: ['stand'], overlay: 'bubble', fps: 0 },
};

export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
}

/** Merge same-coloured horizontal runs so the SVG stays compact. */
export function frameRects(frame: SpriteFrame, colors: CharacterColors): PixelRect[] {
  const rects: PixelRect[] = [];
  frame.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      if (key === '.') {
        x += 1;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === key) end += 1;
      const colorKey = KEY_TO_COLOR[key];
      if (colorKey) {
        rects.push({ x, y, width: end - x, height: 1, fill: colors[colorKey] });
      }
      x = end;
    }
  });
  return rects;
}

/**
 * Props the character holds or emits. Drawn on top of the frame so the same
 * body animation can read, drink coffee or hold a notebook.
 */
export function overlayRects(overlay: SpriteOverlay, colors: CharacterColors): PixelRect[] {
  const rect = (x: number, y: number, width: number, height: number, fill: string): PixelRect => ({
    x,
    y,
    width,
    height,
    fill,
  });
  switch (overlay) {
    case 'mug':
      return [
        rect(9, 11, 2, 2, colors.mug),
        rect(11, 12, 1, 1, colors.mug),
        rect(10, 9, 1, 1, colors.steam),
      ];
    case 'book':
      return [
        rect(3, 11, 6, 3, colors.paper),
        rect(5, 11, 1, 3, colors.ink),
        rect(3, 11, 1, 1, colors.accent),
      ];
    case 'notebook':
      return [
        rect(4, 12, 5, 2, colors.paper),
        rect(8, 10, 1, 3, colors.accent),
        rect(4, 12, 5, 1, colors.ink),
      ];
    case 'thought':
      return [
        rect(9, 1, 3, 2, colors.paper),
        rect(10, 3, 1, 1, colors.paper),
        rect(9, 1, 1, 1, colors.ink),
        rect(11, 2, 1, 1, colors.ink),
      ];
    case 'bubble':
      return [
        rect(8, 0, 4, 2, colors.paper),
        rect(9, 2, 1, 1, colors.paper),
        rect(8, 0, 1, 1, colors.ink),
        rect(10, 1, 1, 1, colors.ink),
      ];
    default:
      return [];
  }
}

export function clipSprite(clip: AgentClip): ClipSprite {
  return CLIP_SPRITES[clip];
}

export function isLyingClip(clip: AgentClip): boolean {
  return CLIP_SPRITES[clip].frames[0] === 'sleep';
}

/** Present for the sprite unit tests and for spotting authoring mistakes. */
export function validateSprite(frame: SpriteFrame): string[] {
  const problems: string[] = [];
  frame.rows.forEach((row, index) => {
    if (row.length !== frame.width) {
      problems.push(`row ${index}: ${row.length} chars, expected ${frame.width}`);
    }
    for (const key of row) {
      if (key !== '.' && !(key in KEY_TO_COLOR)) {
        problems.push(`row ${index}: unknown key "${key}"`);
      }
    }
  });
  return problems;
}