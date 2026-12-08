import { describe, expect, it } from 'vitest';
import {
  CLIP_SPRITES,
  FRAMES,
  clipSprite,
  frameRects,
  overlayRects,
  validateSprite,
} from './sprites';
import type { AgentClip } from './types';
import { CHARACTER_PALETTES, resolveCharacterColors } from './palette';

const clips: AgentClip[] = [
  'sleep',
  'sit',
  'read',
  'relax',
  'computer',
  'coffee',
  'walk',
  'type',
  'code',
  'think',
  'monitor',
  'notes',
  'wait',
  'collaborate',
];

const colors = resolveCharacterColors({ palette: 'ember' }, 'agent-1');

describe('sprite data', () => {
  it('has rectangular frames with only known palette keys', () => {
    for (const [name, frame] of Object.entries(FRAMES)) {
      expect(validateSprite(frame), `${name} frame`).toEqual([]);
    }
  });

  it('maps every animation clip to at least one frame', () => {
    for (const clip of clips) {
      const sprite = clipSprite(clip);
      expect(sprite.frames.length).toBeGreaterThanOrEqual(1);
      expect(FRAMES[sprite.frames[0]]).toBeDefined();
      if (sprite.frames[1]) expect(FRAMES[sprite.frames[1]]).toBeDefined();
    }
    expect(Object.keys(CLIP_SPRITES).sort()).toEqual([...clips].sort());
  });

  it('renders every pixel rect inside the frame', () => {
    for (const frame of Object.values(FRAMES)) {
      for (const rect of frameRects(frame, colors)) {
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.y).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.width).toBeLessThanOrEqual(frame.width);
        expect(rect.y + rect.height).toBeLessThanOrEqual(frame.height);
      }
    }
  });

  it('keeps overlays inside the standing sprite', () => {
    for (const clip of clips) {
      for (const rect of overlayRects(clipSprite(clip).overlay, colors)) {
        if (!rect || rect.width === 0) continue;
        expect(rect.x + rect.width).toBeLessThanOrEqual(FRAMES.stand.width);
        expect(rect.y + rect.height).toBeLessThanOrEqual(FRAMES.stand.height);
      }
    }
  });
});

describe('character colours', () => {
  it('resolves named palettes deterministically', () => {
    const first = resolveCharacterColors({ palette: 'ocean' }, 'agent-9');
    const second = resolveCharacterColors({ palette: 'ocean' }, 'agent-9');
    expect(first).toEqual(second);
    expect(first.paletteName).toBe('ocean');
    expect(CHARACTER_PALETTES.some((palette) => palette.name === first.paletteName)).toBe(true);
  });

  it('accepts safe hex overrides and rejects everything else', () => {
    const safe = resolveCharacterColors(
      { hairColor: '#112233', outfitColor: '#AABBCC' },
      'agent-2',
    );
    expect(safe.hair).toBe('#112233');
    expect(safe.shirt).toBe('#aabbcc');
    const unsafe = resolveCharacterColors(
      { hairColor: 'url(javascript:alert(1))', outfitColor: 'red' },
      'agent-2',
    );
    expect(unsafe.hair).toMatch(/^#[0-9a-f]{6}$/);
    expect(unsafe.shirt).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('shades derived colours within the same six-digit format', () => {
    for (const palette of CHARACTER_PALETTES) {
      const resolved = resolveCharacterColors({ palette: palette.name }, 'agent-3');
      expect(resolved.hairShadow).toMatch(/^#[0-9a-f]{6}$/);
      expect(resolved.shirtShadow).toMatch(/^#[0-9a-f]{6}$/);
      expect(resolved.skinShadow).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});