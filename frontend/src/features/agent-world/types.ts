/**
 * Domain types for the Nevatal agent world.
 *
 * The world is a *view* of the agent runtime, never a second source of truth:
 * every status and location below originates from an event or a snapshot. The
 * only locally invented values are the visual journey phases, which animate
 * the trip between a status change and the moment the character reaches the
 * room the status already implies.
 */

export type AgentStatus =
  | 'idle'
  | 'starting'
  | 'working'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'disconnected';

/** Where the authoritative record says the agent is. */
export type AgentLocation = 'apartment' | 'commuting' | 'office';

export type BuildingKind = 'apartment' | 'office';

/** A character clip. Presentation only; it never feeds back into status. */
export type AgentClip =
  | 'sleep'
  | 'sit'
  | 'read'
  | 'relax'
  | 'computer'
  | 'coffee'
  | 'walk'
  | 'type'
  | 'code'
  | 'think'
  | 'monitor'
  | 'notes'
  | 'wait'
  | 'collaborate';

/** A scripted walk between the two buildings. */
export type JourneyKind = 'to-office' | 'to-home';

export type JourneyPhase =
  | 'wake'
  | 'walk-out'
  | 'commute'
  | 'enter-office'
  | 'to-desk'
  | 'work'
  | 'leave-desk'
  | 'exit-office'
  | 'commute-home'
  | 'enter-apartment'
  | 'home';

export type Accessory = 'none' | 'headphones' | 'glasses';

export interface CharacterAppearance {
  /** Named palette from `palette.ts`; unknown names fall back deterministically. */
  palette?: string;
  /** Optional hex overrides. Validated with `SAFE_COLOR`. */
  hairColor?: string;
  outfitColor?: string;
  skinColor?: string;
  accessory?: Accessory;
}

export interface ProjectRecord {
  id: string;
  name: string;
  url?: string;
}

export interface ExecutionRecord {
  id: string;
  task?: string;
  projectId?: string;
  startedAt?: string;
  completedAt?: string;
  /** 0..1, clamped on ingest. */
  progress?: number;
  error?: string;
  logsUrl?: string;
}

export interface ActivityRecord {
  id: string;
  at: string;
  type: AgentEventType | 'agent.snapshot';
  summary: string;
}

export interface AgentRecord {
  id: string;
  name: string;
  /** e.g. `claude`, `openai`, `gemini`, `openrouter`. Display only. */
  provider: string;
  /** The runtime profile this agent runs under. Never merged with `id`. */
  profileId: string;
  appearance: CharacterAppearance;
  project?: ProjectRecord;
  status: AgentStatus;
  location: AgentLocation;
  currentExecution?: ExecutionRecord;
  lastCompletedExecution?: ExecutionRecord;
  recentActivity: ActivityRecord[];
  registeredAt?: string;
  updatedAt?: string;
  conversationUrl?: string;
  profileUrl?: string;
}

export type AgentEventType =
  | 'agent.registered'
  | 'agent.started'
  | 'agent.idle'
  | 'agent.updated'
  | 'agent.execution.started'
  | 'agent.execution.progress'
  | 'agent.execution.paused'
  | 'agent.execution.completed'
  | 'agent.execution.failed'
  | 'agent.execution.cancelled'
  | 'agent.disconnected';

/**
 * The normalised event shape the UI consumes. `events.ts` turns untrusted
 * transport payloads into this, dropping every field not listed here.
 */
export interface AgentEvent {
  id: string;
  type: AgentEventType;
  occurredAt: string;
  /** Monotonic per agent when the runtime can provide it. */
  sequence?: number;
  agentId?: string;
  /** Full record, required for `agent.registered`. */
  agent?: AgentRecord;
  execution?: ExecutionRecord;
  status?: AgentStatus;
  message?: string;
  project?: ProjectRecord;
}

export interface AgentSnapshot {
  version: number;
  generatedAt: string;
  projects: ProjectRecord[];
  agents: AgentRecord[];
}

export interface VisualState {
  clip: AgentClip;
  location: AgentLocation;
  phase: JourneyPhase;
  journey?: JourneyKind;
  /** Epoch ms at which the current phase began. */
  startedAt: number;
}

export interface RoomSlot {
  /** Zero-based global slot index, kept stable across re-layouts. */
  index: number;
  floor: number;
  room: number;
  /** Human label such as `3A` or `2C`. */
  label: string;
}

export interface AssignmentMap {
  apartments: Record<string, number>;
  desks: Record<string, number>;
}

export interface FloorLayout {
  floor: number;
  /** One-based floor number shown to people. */
  label: string;
  rooms: RoomSlot[];
}

export interface BuildingLayout {
  kind: BuildingKind;
  floors: FloorLayout[];
  roomsPerFloor: number;
}

export interface AgentWorldSettings {
  apartmentsPerFloor: number;
  desksPerFloor: number;
  extraApartmentFloors: number;
  extraOfficeFloors: number;
  /** Sample data. Always labelled in the UI; never presented as live. */
  preview: boolean;
}

export type ConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'live'
  | 'reconnecting'
  | 'offline';

export type EventSourceKind = 'live' | 'preview' | 'none';

export interface AgentWorldState {
  agents: Record<string, AgentRecord>;
  /** Registration order, used for stable placement. */
  order: string[];
  projects: Record<string, ProjectRecord>;
  visual: Record<string, VisualState>;
  activity: ActivityRecord[];
  seenEventIds: string[];
  lastSequence: Record<string, number>;
  connection: ConnectionStatus;
  source: EventSourceKind;
  /** Epoch ms of the last successful event or snapshot. */
  lastEventAt?: number;
}