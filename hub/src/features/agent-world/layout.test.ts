import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  MAX_ROOMS_PER_FLOOR,
  buildBuildingLayout,
  buildLayouts,
  capacity,
  floorsTopDown,
  normalizeSettings,
  slotByIndex,
} from './layout';

describe('building layout', () => {
  it('always keeps at least two floors, even with no agents', () => {
    const layout = buildBuildingLayout('apartment', 0, 2, 0);
    expect(layout.floors).toHaveLength(2);
    expect(layout.floors[0].rooms).toHaveLength(2);
  });

  it('grows floors from the roster and the rooms per floor', () => {
    expect(buildBuildingLayout('apartment', 5, 2, 0).floors).toHaveLength(3);
    expect(buildBuildingLayout('office', 4, 4, 0).floors).toHaveLength(2);
    expect(buildBuildingLayout('office', 9, 4, 0).floors).toHaveLength(3);
  });

  it('adds the requested extra floors on top', () => {
    const layout = buildBuildingLayout('office', 2, 2, 3);
    expect(layout.floors).toHaveLength(4);
  });

  it('clamps room counts and extra floors to a sane range', () => {
    const settings = normalizeSettings({
      ...DEFAULT_SETTINGS,
      apartmentsPerFloor: 0,
      desksPerFloor: 99,
      extraApartmentFloors: -4,
      extraOfficeFloors: 99,
    });
    expect(settings.apartmentsPerFloor).toBe(1);
    expect(settings.desksPerFloor).toBe(MAX_ROOMS_PER_FLOOR);
    expect(settings.extraApartmentFloors).toBe(0);
    expect(settings.extraOfficeFloors).toBe(8);
  });

  it('labels every slot uniquely with floor and letter', () => {
    const layout = buildBuildingLayout('apartment', 6, 2, 0);
    const labels = layout.floors.flatMap((floor) => floor.rooms.map((room) => room.label));
    expect(labels).toEqual(['1A', '1B', '2A', '2B', '3A', '3B']);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('maps a slot index back to its floor and room', () => {
    const layout = buildBuildingLayout('office', 6, 3, 0);
    expect(slotByIndex(layout, 0)?.label).toBe('1A');
    expect(slotByIndex(layout, 4)?.label).toBe('2B');
    expect(slotByIndex(layout, 99)).toBeUndefined();
    expect(slotByIndex(layout, -1)).toBeUndefined();
  });

  it('sizes capacity from the drawn floors', () => {
    const layout = buildBuildingLayout('apartment', 3, 2, 1);
    expect(capacity(layout)).toBe(6);
  });

  it('returns floors highest first for drawing', () => {
    const layout = buildBuildingLayout('apartment', 5, 2, 0);
    expect(floorsTopDown(layout).map((floor) => floor.floor)).toEqual([2, 1, 0]);
  });

  it('builds both buildings from one settings object', () => {
    const layouts = buildLayouts(7, { ...DEFAULT_SETTINGS, apartmentsPerFloor: 1, desksPerFloor: 3 });
    expect(layouts.apartment.floors).toHaveLength(7);
    expect(layouts.apartment.roomsPerFloor).toBe(1);
    expect(layouts.office.floors).toHaveLength(3);
    expect(layouts.office.roomsPerFloor).toBe(3);
  });
});