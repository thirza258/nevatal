/**
 * Dynamic building layout.
 *
 * Floors are derived from how many agents exist, never hardcoded. Both
 * buildings always have at least two floors so the cutaway reads as a
 * building even when the roster is empty. Extra floors can be added from the
 * environment settings for breathing room.
 */

import type { AgentWorldSettings, BuildingKind, BuildingLayout, FloorLayout, RoomSlot } from './types';

export const MIN_FLOORS = 2;
export const MIN_ROOMS_PER_FLOOR = 1;
export const MAX_ROOMS_PER_FLOOR = 4;
export const DEFAULT_SETTINGS: AgentWorldSettings = {
  // Four bays per floor fill the width: eight rooms across the two buildings.
  // Narrower rooms still fit the character because the sprite scales down.
  apartmentsPerFloor: 4,
  desksPerFloor: 4,
  extraApartmentFloors: 0,
  extraOfficeFloors: 0,
  preview: false,
};

const ROOM_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

export function normalizeSettings(settings: AgentWorldSettings): AgentWorldSettings {
  return {
    apartmentsPerFloor: clamp(settings.apartmentsPerFloor, MIN_ROOMS_PER_FLOOR, MAX_ROOMS_PER_FLOOR),
    desksPerFloor: clamp(settings.desksPerFloor, MIN_ROOMS_PER_FLOOR, MAX_ROOMS_PER_FLOOR),
    extraApartmentFloors: clamp(settings.extraApartmentFloors, 0, 8),
    extraOfficeFloors: clamp(settings.extraOfficeFloors, 0, 8),
    preview: Boolean(settings.preview),
  };
}

export function buildBuildingLayout(
  kind: BuildingKind,
  agentCount: number,
  roomsPerFloor: number,
  extraFloors: number,
): BuildingLayout {
  const perFloor = clamp(roomsPerFloor, MIN_ROOMS_PER_FLOOR, MAX_ROOMS_PER_FLOOR);
  const needed = Math.max(1, Math.ceil(agentCount / perFloor));
  const floorCount = Math.max(MIN_FLOORS, needed + clamp(extraFloors, 0, 8));
  const floors: FloorLayout[] = [];

  for (let floor = 0; floor < floorCount; floor += 1) {
    const rooms: RoomSlot[] = [];
    for (let room = 0; room < perFloor; room += 1) {
      const index = floor * perFloor + room;
      rooms.push({
        index,
        floor,
        room,
        label: `${floor + 1}${ROOM_LETTERS[room] ?? room + 1}`,
      });
    }
    floors.push({ floor, label: `Floor ${floor + 1}`, rooms });
  }

  return { kind, floors, roomsPerFloor: perFloor };
}

export function buildLayouts(
  agentCount: number,
  settings: AgentWorldSettings,
): { apartment: BuildingLayout; office: BuildingLayout } {
  const normalized = normalizeSettings(settings);
  return {
    apartment: buildBuildingLayout(
      'apartment',
      agentCount,
      normalized.apartmentsPerFloor,
      normalized.extraApartmentFloors,
    ),
    office: buildBuildingLayout(
      'office',
      agentCount,
      normalized.desksPerFloor,
      normalized.extraOfficeFloors,
    ),
  };
}

export function capacity(layout: BuildingLayout): number {
  return layout.floors.length * layout.roomsPerFloor;
}

export function slotByIndex(layout: BuildingLayout, index: number | undefined): RoomSlot | undefined {
  if (index == null) return undefined;
  if (!Number.isInteger(index) || index < 0) return undefined;
  const floor = layout.floors[Math.floor(index / layout.roomsPerFloor)];
  return floor?.rooms[index % layout.roomsPerFloor];
}

export function slotForAgent(
  layout: BuildingLayout,
  assignments: Record<string, number>,
  agentId: string,
): RoomSlot | undefined {
  return slotByIndex(layout, assignments[agentId]);
}

/** Floors rendered highest first, the way a cutaway building is drawn. */
export function floorsTopDown(layout: BuildingLayout): FloorLayout[] {
  return [...layout.floors].reverse();
}