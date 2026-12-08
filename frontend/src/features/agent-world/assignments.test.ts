import { describe, expect, it } from 'vitest';
import { assignAll, assignBuilding } from './assignments';
import { buildBuildingLayout } from './layout';

describe('slot assignment', () => {
  it('fills the lowest free slots without overlaps', () => {
    const layout = buildBuildingLayout('apartment', 4, 2, 0);
    const { assignments } = assignBuilding(['a', 'b', 'c', 'd'], {}, layout);
    expect(assignments).toEqual({ a: 0, b: 1, c: 2, d: 3 });
    expect(new Set(Object.values(assignments)).size).toBe(4);
  });

  it('keeps sticky assignments across calls', () => {
    const layout = buildBuildingLayout('apartment', 4, 2, 0);
    const first = assignBuilding(['a', 'b', 'c'], {}, layout);
    const second = assignBuilding(['a', 'b', 'c'], first.assignments, layout);
    expect(second.assignments).toEqual(first.assignments);
    expect(second.changed).toBe(false);
  });

  it('reassigns a sticky slot that no longer exists in the layout', () => {
    const layout = buildBuildingLayout('apartment', 3, 2, 0);
    const { assignments, changed } = assignBuilding(['a', 'b'], { a: 9, b: 0 }, layout);
    expect(assignments.b).toBe(0);
    expect(assignments.a).toBe(1);
    expect(changed).toBe(true);
  });

  it('frees a removed agent’s slot for the next agent', () => {
    const layout = buildBuildingLayout('apartment', 4, 2, 0);
    const first = assignBuilding(['a', 'b'], {}, layout);
    const second = assignBuilding(['a', 'c'], first.assignments, layout);
    expect(second.assignments.a).toBe(first.assignments.a);
    expect(second.assignments.c).toBe(first.assignments.b);
  });

  it('resolves duplicate incoming slots deterministically in roster order', () => {
    const layout = buildBuildingLayout('apartment', 4, 2, 0);
    const { assignments } = assignBuilding(['a', 'b', 'c'], { a: 1, b: 1, c: 0 }, layout);
    expect(assignments.a).toBe(1);
    expect(assignments.b).not.toBe(1);
    expect(assignments.c).toBe(0);
  });

  it('assigns both buildings and reports a real change', () => {
    const apartment = buildBuildingLayout('apartment', 2, 2, 0);
    const office = buildBuildingLayout('office', 2, 2, 0);
    const first = assignAll(['a', 'b'], { apartments: {}, desks: {} }, apartment, office);
    expect(first.changed).toBe(true);
    expect(first.assignments.apartments).toEqual({ a: 0, b: 1 });
    expect(first.assignments.desks).toEqual({ a: 0, b: 1 });
    const second = assignAll(['a', 'b'], first.assignments, apartment, office);
    expect(second.changed).toBe(false);
  });
});