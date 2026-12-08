/**
 * Pixel-art palette.
 *
 * Agent appearance is data, so colours are resolved here from a small named
 * palette plus optional overrides. Overrides are accepted only as six-digit
 * hex, which keeps arbitrary strings out of inline SVG attributes and keeps
 * every character inside the same limited, harmonious palette.
 */

import type { Accessory, AgentRecord, CharacterAppearance } from './types';
import { stableHash } from './presentation';

export const SAFE_COLOR = /^#[0-9a-f]{6}$/i;

export interface CharacterPalette {
  name: string;
  hair: string;
  shirt: string;
  accent: string;
}

export const CHARACTER_PALETTES: CharacterPalette[] = [
  { name: 'ember', hair: '#3b2737', shirt: '#c94f4f', accent: '#f2b74b' },
  { name: 'ocean', hair: '#2a3344', shirt: '#3f7fb5', accent: '#7fd4e6' },
  { name: 'moss', hair: '#4b3324', shirt: '#5f8f5a', accent: '#d7d46a' },
  { name: 'dusk', hair: '#3b2b45', shirt: '#7d5aa6', accent: '#e6a6d8' },
  { name: 'sand', hair: '#5a3c27', shirt: '#d8a24e', accent: '#f7e3a1' },
  { name: 'rose', hair: '#4a2b35', shirt: '#c46a86', accent: '#f4c6d4' },
  { name: 'slate', hair: '#2d3038', shirt: '#5c6b7a', accent: '#9fb3c8' },
  { name: 'mint', hair: '#3a2f2a', shirt: '#4fa3a0', accent: '#a9e5c9' },
];

const SKIN_TONES = ['#f2c6a0', '#e0a878', '#c08a5e', '#9a6544', '#7a4b32', '#f6d7b8'];
const EYE = '#20242f';
const PANTS = '#38445c';
const PANTS_SHADOW = '#2b3549';
const SHOES = '#242832';
const PAPER = '#f8f2e4';
const INK = '#424a5a';
const MUG = '#f2b74b';
const STEAM = '#d7e4ea';

export interface CharacterColors {
  hair: string;
  hairShadow: string;
  skin: string;
  skinShadow: string;
  eye: string;
  shirt: string;
  shirtShadow: string;
  pants: string;
  pantsShadow: string;
  shoes: string;
  accent: string;
  paper: string;
  ink: string;
  mug: string;
  steam: string;
  accessory: Accessory;
  paletteName: string;
}

function shade(hex: string, factor: number): string {
  if (!SAFE_COLOR.test(hex)) return hex;
  const value = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) => {
    const next = Math.round(((value >> shift) & 0xff) * factor);
    return Math.min(255, Math.max(0, next));
  };
  const red = channel(16);
  const green = channel(8);
  const blue = channel(0);
  return `#${((red << 16) | (green << 8) | blue).toString(16).padStart(6, '0')}`;
}

function hexOr(value: string | undefined, fallback: string): string {
  return value && SAFE_COLOR.test(value) ? value.toLowerCase() : fallback;
}

export function isAccessory(value: unknown): value is Accessory {
  return value === 'none' || value === 'headphones' || value === 'glasses';
}

export function resolvePaletteName(appearance: CharacterAppearance, agentId: string): string {
  const named = CHARACTER_PALETTES.find((palette) => palette.name === appearance.palette);
  if (named) return named.name;
  return CHARACTER_PALETTES[stableHash(agentId) % CHARACTER_PALETTES.length].name;
}

export function resolveCharacterColors(
  appearance: CharacterAppearance,
  agentId: string,
): CharacterColors {
  const paletteName = resolvePaletteName(appearance, agentId);
  const palette = CHARACTER_PALETTES.find((entry) => entry.name === paletteName)!;
  const hash = stableHash(agentId);
  const hair = hexOr(appearance.hairColor, palette.hair);
  const shirt = hexOr(appearance.outfitColor, palette.shirt);
  const skin = hexOr(appearance.skinColor, SKIN_TONES[hash % SKIN_TONES.length]);
  return {
    hair,
    hairShadow: shade(hair, 0.72),
    skin,
    skinShadow: shade(skin, 0.82),
    eye: EYE,
    shirt,
    shirtShadow: shade(shirt, 0.74),
    pants: PANTS,
    pantsShadow: PANTS_SHADOW,
    shoes: SHOES,
    accent: palette.accent,
    paper: PAPER,
    ink: INK,
    mug: MUG,
    steam: STEAM,
    accessory: isAccessory(appearance.accessory) ? appearance.accessory : 'none',
    paletteName,
  };
}

export function characterColorsForAgent(agent: AgentRecord): CharacterColors {
  return resolveCharacterColors(agent.appearance, agent.id);
}

/** Colours for the room scenes. Two variants keep neighbouring rooms varied. */
export interface RoomColors {
  wall: string;
  wallShade: string;
  floor: string;
  floorShade: string;
  slab: string;
  slabLight: string;
  wood: string;
  woodDark: string;
  fabric: string;
  fabricDark: string;
  screen: string;
  screenGlow: string;
  plant: string;
  plantDark: string;
  window: string;
  windowSky: string;
  windowCity: string;
  white: string;
  metal: string;
  carpet: string;
  ink: string;
  accent: string;
  rug: string;
  rugAlt: string;
}

export const ROOM_COLORS: RoomColors = {
  wall: '#f6f5f1',
  wallShade: '#e7e2d8',
  floor: '#d8c0a0',
  floorShade: '#c6a97f',
  slab: '#0b0b0d',
  slabLight: '#dcd6ca',
  wood: '#c99a6b',
  woodDark: '#9b6e48',
  fabric: '#fff7e8',
  fabricDark: '#e7d6bf',
  screen: '#0069d6',
  screenGlow: '#8cc8ff',
  plant: '#4f9d69',
  plantDark: '#35704a',
  window: '#0b0b0d',
  windowSky: '#bfe3f2',
  windowCity: '#9dbad6',
  white: '#ffffff',
  metal: '#b9c4cf',
  carpet: '#dce6ef',
  ink: '#0b0b0d',
  accent: '#ffc700',
  rug: '#ffc700',
  rugAlt: '#9cc4f0',
};

export const APARTMENT_WALL_VARIANTS = ['#fff3c2', '#f6f5f1', '#fde7a8', '#efeae0'];
export const OFFICE_WALL_VARIANTS = ['#f6f5f1', '#eaf2fa', '#f0ece3', '#fffbea'];