/**
 * Local persistence for the world.
 *
 * Only placement, appearance and execution metadata are stored; nothing here
 * is a credential. Every read is defensive because storage can be unavailable
 * (private windows), full, or written by an older build.
 */

import type {
  ActivityRecord,
  AgentRecord,
  AgentWorldSettings,
  AssignmentMap,
  ProjectRecord,
} from './types';
import { DEFAULT_SETTINGS, normalizeSettings } from './layout';

export const STORAGE_KEYS = {
  settings: 'nevatal.agentWorld.settings.v1',
  assignments: 'nevatal.agentWorld.assignments.v1',
  snapshot: 'nevatal.agentWorld.snapshot.v1',
} as const;

function readJson(key: string): unknown {
  if (typeof localStorage === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked storage must never stop the world from rendering.
  }
}

export function hasStoredSettings(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_KEYS.settings) !== null;
  } catch {
    return false;
  }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : undefined;
}

export function loadSettings(): AgentWorldSettings {
  const stored = asRecord(readJson(STORAGE_KEYS.settings));
  if (!stored) return { ...DEFAULT_SETTINGS };

  const apartments = Number(stored.apartmentsPerFloor ?? DEFAULT_SETTINGS.apartmentsPerFloor);
  const desks = Number(stored.desksPerFloor ?? DEFAULT_SETTINGS.desksPerFloor);
  // The first build defaulted to two bays per floor. Treat an untouched 2/2
  // setting as "not chosen" so existing visitors see the new four-bay grid;
  // an explicit 1/2, 3/2, etc. is kept.
  const legacyDefaults = apartments === 2 && desks === 2;

  return normalizeSettings({
    apartmentsPerFloor: legacyDefaults ? DEFAULT_SETTINGS.apartmentsPerFloor : apartments,
    desksPerFloor: legacyDefaults ? DEFAULT_SETTINGS.desksPerFloor : desks,
    extraApartmentFloors: Number(
      stored.extraApartmentFloors ?? DEFAULT_SETTINGS.extraApartmentFloors,
    ),
    extraOfficeFloors: Number(stored.extraOfficeFloors ?? DEFAULT_SETTINGS.extraOfficeFloors),
    preview: Boolean(stored.preview),
  });
}

export function saveSettings(settings: AgentWorldSettings): void {
  writeJson(STORAGE_KEYS.settings, normalizeSettings(settings));
}

function readSlotRecord(value: unknown): Record<string, number> {
  const record = asRecord(value);
  if (!record) return {};
  const slots: Record<string, number> = {};
  for (const [agentId, slot] of Object.entries(record)) {
    if (typeof slot === 'number' && Number.isInteger(slot) && slot >= 0) slots[agentId] = slot;
  }
  return slots;
}

export function loadAssignments(): AssignmentMap {
  const stored = asRecord(readJson(STORAGE_KEYS.assignments));
  if (!stored) return { apartments: {}, desks: {} };
  return {
    apartments: readSlotRecord(stored.apartments),
    desks: readSlotRecord(stored.desks),
  };
}

export function saveAssignments(assignments: AssignmentMap): void {
  writeJson(STORAGE_KEYS.assignments, assignments);
}

export function clearAssignments(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.assignments);
  } catch {
    // Ignore.
  }
}

export interface PersistedWorld {
  version: 1;
  savedAt: string;
  agents: AgentRecord[];
  order: string[];
  projects: ProjectRecord[];
  activity: ActivityRecord[];
  lastEventAt?: number;
}

export function loadWorldSnapshot(): PersistedWorld | undefined {
  const stored = asRecord(readJson(STORAGE_KEYS.snapshot));
  if (!stored || stored.version !== 1) return undefined;
  if (!Array.isArray(stored.agents) || !Array.isArray(stored.order)) return undefined;
  const agents = stored.agents.filter(isPersistedAgent);
  if (agents.length === 0) return undefined;
  const known = new Set(agents.map((agent) => agent.id));
  return {
    version: 1,
    savedAt: typeof stored.savedAt === 'string' ? stored.savedAt : new Date(0).toISOString(),
    agents,
    order: stored.order.filter((id): id is string => typeof id === 'string' && known.has(id)),
    projects: Array.isArray(stored.projects)
      ? stored.projects.filter(isPersistedProject)
      : [],
    activity: Array.isArray(stored.activity) ? stored.activity.filter(isPersistedActivity) : [],
    lastEventAt: typeof stored.lastEventAt === 'number' ? stored.lastEventAt : undefined,
  };
}

export function saveWorldSnapshot(world: PersistedWorld): void {
  writeJson(STORAGE_KEYS.snapshot, world);
}

export function clearWorldSnapshot(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.snapshot);
  } catch {
    // Ignore.
  }
}

function isPersistedAgent(value: unknown): value is AgentRecord {
  const agent = asRecord(value);
  if (!agent) return false;
  return (
    typeof agent.id === 'string' &&
    typeof agent.name === 'string' &&
    typeof agent.provider === 'string' &&
    typeof agent.profileId === 'string' &&
    typeof agent.status === 'string' &&
    typeof agent.location === 'string'
  );
}

function isPersistedProject(value: unknown): value is ProjectRecord {
  const project = asRecord(value);
  return Boolean(project && typeof project.id === 'string' && typeof project.name === 'string');
}

function isPersistedActivity(value: unknown): value is ActivityRecord {
  const activity = asRecord(value);
  return Boolean(
    activity &&
      typeof activity.id === 'string' &&
      typeof activity.at === 'string' &&
      typeof activity.summary === 'string',
  );
}