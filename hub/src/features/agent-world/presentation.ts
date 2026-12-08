/**
 * Presentation helpers shared by the section, the details view and the tests.
 *
 * Everything here is pure: labels, deterministic animation choices, phase
 * timing and safe formatting. Keeping it out of the components means one set
 * of rules drives every surface.
 */

import type {
  AgentClip,
  AgentEvent,
  AgentRecord,
  AgentStatus,
  AgentWorldSettings,
  AgentLocation,
  BuildingKind,
  JourneyKind,
  JourneyPhase,
} from './types';

export const STATUS_LABELS: Record<AgentStatus, string> = {
  idle: 'Idle',
  starting: 'Starting',
  working: 'Working',
  paused: 'Paused',
  completed: 'Completed',
  failed: 'Failed',
  disconnected: 'Disconnected',
};

export const STATUS_ICONS: Record<AgentStatus, string> = {
  idle: '○',
  starting: '↻',
  working: '●',
  paused: '❚❚',
  completed: '✓',
  failed: '!',
  disconnected: '◌',
};

/**
 * Badge classes for the dark world surfaces. The icon and the text label next
 * to every badge carry the status too, so colour is never the only signal.
 */
export const STATUS_TONES: Record<AgentStatus, string> = {
  idle: 'border-slate-600 bg-slate-700/80 text-slate-100',
  starting: 'border-sky-700 bg-sky-900/70 text-sky-100',
  working: 'border-emerald-700 bg-emerald-900/70 text-emerald-100',
  paused: 'border-amber-700 bg-amber-900/70 text-amber-100',
  completed: 'border-indigo-700 bg-indigo-900/70 text-indigo-100',
  failed: 'border-rose-700 bg-rose-900/70 text-rose-100',
  disconnected: 'border-slate-700 bg-slate-800/80 text-slate-400',
};

export const STATUS_DOT_TONES: Record<AgentStatus, string> = {
  idle: 'bg-slate-400',
  starting: 'bg-sky-400 animate-pulse',
  working: 'bg-emerald-400 animate-pulse',
  paused: 'bg-amber-400',
  completed: 'bg-indigo-400',
  failed: 'bg-rose-400',
  disconnected: 'bg-slate-600',
};

export const CLIP_LABELS: Record<AgentClip, string> = {
  sleep: 'sleeping',
  sit: 'sitting',
  read: 'reading',
  relax: 'relaxing',
  computer: 'using the computer',
  coffee: 'drinking coffee',
  walk: 'walking',
  type: 'typing',
  code: 'coding',
  think: 'thinking',
  monitor: 'watching the monitor',
  notes: 'taking notes',
  wait: 'waiting',
  collaborate: 'collaborating',
};

export const PHASE_LABELS: Record<JourneyPhase, string> = {
  wake: 'waking up',
  'walk-out': 'leaving the apartment',
  commute: 'commuting to the office',
  'enter-office': 'entering the office',
  'to-desk': 'walking to the desk',
  work: 'at the desk',
  'leave-desk': 'leaving the desk',
  'exit-office': 'leaving the office',
  'commute-home': 'heading home',
  'enter-apartment': 'entering the apartment',
  home: 'at home',
};

export const LOCATION_LABELS: Record<AgentLocation, string> = {
  apartment: 'Apartment',
  commuting: 'In transit',
  office: 'Office',
};

export const BUILDING_LABELS: Record<BuildingKind, string> = {
  apartment: 'Apartment building',
  office: 'Office building',
};

export const SOURCE_LABELS = {
  live: 'Live',
  preview: 'Preview',
  none: 'Not connected',
} as const;

export const CONNECTION_LABELS = {
  idle: 'Idle',
  connecting: 'Connecting',
  live: 'Live',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
} as const;

export const OFFICE_CLIPS: AgentClip[] = ['type', 'code', 'monitor', 'notes', 'think', 'collaborate'];

/** A stable, tiny string hash. Used to vary idle clips without randomness. */
export function stableHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/** True while the agent is engaged with a real execution. */
export function isActiveStatus(status: AgentStatus): boolean {
  return status === 'working' || status === 'starting' || status === 'paused';
}

/**
 * An agent that is not working is asleep in its apartment. `starting` is the
 * brief exception: it is preparing before the execution event sends it to the
 * office.
 */
export function homeClip(status: AgentStatus = 'idle'): AgentClip {
  if (status === 'starting') return 'coffee';
  return 'sleep';
}

/** The clip used while an agent is supposed to be at its desk. */
export function officeClip(agent: AgentRecord): AgentClip {
  if (agent.status === 'paused') return 'think';
  if (agent.status === 'completed') return 'monitor';
  const seed = agent.currentExecution?.id ?? agent.id;
  return OFFICE_CLIPS[stableHash(seed) % OFFICE_CLIPS.length];
}

export interface JourneyStep {
  phase: JourneyPhase;
  duration: number;
  location: AgentLocation;
  clip: AgentClip;
}

/**
 * How long the *visual* trip takes. These timers never invent a status: the
 * authoritative status has already changed when the journey starts; the
 * sequence only moves the character to the room that status implies.
 */
export const JOURNEY_STEPS: Record<JourneyKind, JourneyStep[]> = {
  'to-office': [
    { phase: 'wake', duration: 650, location: 'apartment', clip: 'walk' },
    { phase: 'walk-out', duration: 550, location: 'apartment', clip: 'walk' },
    { phase: 'commute', duration: 900, location: 'commuting', clip: 'walk' },
    { phase: 'enter-office', duration: 550, location: 'office', clip: 'walk' },
    { phase: 'to-desk', duration: 500, location: 'office', clip: 'walk' },
    { phase: 'work', duration: 0, location: 'office', clip: 'type' },
  ],
  'to-home': [
    { phase: 'leave-desk', duration: 450, location: 'office', clip: 'walk' },
    { phase: 'exit-office', duration: 550, location: 'office', clip: 'walk' },
    { phase: 'commute-home', duration: 900, location: 'commuting', clip: 'walk' },
    { phase: 'enter-apartment', duration: 550, location: 'apartment', clip: 'walk' },
    { phase: 'home', duration: 0, location: 'apartment', clip: 'sit' },
  ],
};

export function journeyStep(
  journey: JourneyKind,
  phase: JourneyPhase,
): JourneyStep | undefined {
  return JOURNEY_STEPS[journey].find((step) => step.phase === phase);
}

export function nextJourneyStep(
  journey: JourneyKind,
  phase: JourneyPhase,
): JourneyStep | undefined {
  const steps = JOURNEY_STEPS[journey];
  const index = steps.findIndex((step) => step.phase === phase);
  return index >= 0 ? steps[index + 1] : undefined;
}

/** Deterministic room/desk animation is chosen elsewhere; this is the phase clip. */
export function clipForPhase(
  journey: JourneyKind,
  phase: JourneyPhase,
  agent: AgentRecord,
): AgentClip {
  const step = journeyStep(journey, phase);
  if (!step) return homeClip(agent.status);
  if (step.phase === 'work') return officeClip(agent);
  if (step.phase === 'home') return homeClip(agent.status);
  return step.clip;
}

export interface EventSummaryInput {
  event: AgentEvent;
  agentName: string;
  task?: string;
  project?: string;
}

/** A short, human sentence for the activity ticker and the aria-live region. */
export function summarizeEvent({ event, agentName, task, project }: EventSummaryInput): string {
  const detail = task || project;
  switch (event.type) {
    case 'agent.registered':
      return `${agentName} registered${project ? ` for ${project}` : ''}.`;
    case 'agent.started':
      return `${agentName} is starting up.`;
    case 'agent.idle':
      return `${agentName} is idle in the apartment.`;
    case 'agent.updated':
      return `${agentName}'s profile was updated.`;
    case 'agent.execution.started':
      return `${agentName} started ${detail ? detail : 'an execution'}.`;
    case 'agent.execution.progress':
      return `${agentName} is working${detail ? ` on ${detail}` : ''}.`;
    case 'agent.execution.paused':
      return `${agentName} paused${detail ? ` ${detail}` : ''}.`;
    case 'agent.execution.completed':
      return `${agentName} completed${detail ? ` ${detail}` : ' an execution'}.`;
    case 'agent.execution.failed':
      return `${agentName} failed${detail ? ` ${detail}` : ''}.`;
    case 'agent.execution.cancelled':
      return `${agentName} cancelled${detail ? ` ${detail}` : ' an execution'}.`;
    case 'agent.disconnected':
      return `${agentName} disconnected.`;
    default:
      return `${agentName} updated.`;
  }
}

/** `1m 04s`, `2h 11m`; empty when there is no usable timestamp. */
export function formatDuration(milliseconds: number): string {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return '0s';
  const totalSeconds = Math.floor(milliseconds / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${String(minutes % 60).padStart(2, '0')}m`;
}

export function formatClock(iso: string | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

/**
 * Only http(s) leaves are rendered. Event payloads are untrusted, and this
 * closes `javascript:` and `data:` links without having to trust the source.
 */
export function safeUrl(value: string | undefined): string | undefined {
  if (!value || value.length > 2048) return undefined;
  try {
    const base = typeof window === 'undefined' ? 'https://chat.nevatal.id' : window.location.origin;
    const parsed = new URL(value, base);
    // A link must not carry its own credentials into the page either.
    if (parsed.username || parsed.password) return undefined;
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function countActive(agents: AgentRecord[]): number {
  return agents.filter((agent) => isActiveStatus(agent.status)).length;
}

export function roomsPerFloor(kind: BuildingKind, settings: AgentWorldSettings): number {
  return kind === 'apartment' ? settings.apartmentsPerFloor : settings.desksPerFloor;
}

export function extraFloors(kind: BuildingKind, settings: AgentWorldSettings): number {
  return kind === 'apartment' ? settings.extraApartmentFloors : settings.extraOfficeFloors;
}

export function projectLabel(agent: AgentRecord): string | undefined {
  return agent.project?.name ?? agent.currentExecution?.projectId;
}