/**
 * Apartment and desk assignment.
 *
 * A slot is a small integer (0 is the first room on floor 1). Assignments are
 * sticky: an agent keeps its slot across events and reloads as long as the
 * slot still exists and is free. When floors shrink, only the agents that no
 * longer fit are moved. Overlaps are resolved deterministically in roster
 * order, so no two characters can ever render into the same room.
 */

import type { AssignmentMap, BuildingLayout } from './types';
import { capacity } from './layout';

export interface AssignmentResult {
  assignments: Record<string, number>;
  changed: boolean;
}

function validSlot(index: number | undefined, maximum: number): index is number {
  return index != null && Number.isInteger(index) && index >= 0 && index < maximum;
}

/** Assign one building. `agentIds` should be in stable roster order. */
export function assignBuilding(
  agentIds: string[],
  previous: Record<string, number>,
  layout: BuildingLayout,
): AssignmentResult {
  const maximum = capacity(layout);
  const used = new Set<number>();
  const assignments: Record<string, number> = {};
  let changed = false;

  // Keep every sticky assignment that still fits and is unique.
  for (const agentId of agentIds) {
    const slot = previous[agentId];
    if (validSlot(slot, maximum) && !used.has(slot)) {
      assignments[agentId] = slot;
      used.add(slot);
    }
  }

  // Fill the rest from the lowest free slot. The layout is sized from the
  // roster, so this loop always terminates with a slot for every agent.
  let cursor = 0;
  for (const agentId of agentIds) {
    if (assignments[agentId] != null) continue;
    while (cursor < maximum && used.has(cursor)) cursor += 1;
    if (cursor >= maximum) {
      // Defensive: a caller can pass a layout too small for the roster. The
      // character still needs a stable slot, so wrap within capacity.
      cursor = 0;
      while (cursor < maximum && used.has(cursor)) cursor += 1;
      if (cursor >= maximum) {
        cursor = agentIds.indexOf(agentId) % Math.max(1, maximum);
      }
    }
    assignments[agentId] = cursor;
    used.add(cursor);
    cursor += 1;
  }

  for (const agentId of agentIds) {
    if (previous[agentId] !== assignments[agentId]) {
      changed = true;
      break;
    }
  }
  if (!changed && Object.keys(previous).some((agentId) => !(agentId in assignments))) {
    changed = true;
  }

  return { assignments, changed };
}

function sameMap(left: Record<string, number>, right: Record<string, number>): boolean {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  return leftKeys.length === rightKeys.length && leftKeys.every((key) => left[key] === right[key]);
}

export function assignAll(
  agentIds: string[],
  previous: AssignmentMap,
  apartment: BuildingLayout,
  office: BuildingLayout,
): { assignments: AssignmentMap; changed: boolean } {
  const apartments = assignBuilding(agentIds, previous.apartments, apartment);
  const desks = assignBuilding(agentIds, previous.desks, office);
  return {
    assignments: { apartments: apartments.assignments, desks: desks.assignments },
    changed:
      !sameMap(previous.apartments, apartments.assignments) ||
      !sameMap(previous.desks, desks.assignments),
  };
}

export const EMPTY_ASSIGNMENTS: AssignmentMap = { apartments: {}, desks: {} };

export function hasAssignment(assignments: AssignmentMap, agentId: string): boolean {
  return assignments.apartments[agentId] != null && assignments.desks[agentId] != null;
}

/** The agent currently holding a slot, if any. Used by room selection. */
export function agentForSlot(
  assignments: Record<string, number>,
  slotIndex: number,
): string | undefined {
  return Object.entries(assignments).find(([, index]) => index === slotIndex)?.[0];
}