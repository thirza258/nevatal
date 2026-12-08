/**
 * The world reducer.
 *
 * Status and location are authoritative inputs. The reducer derives a second,
 * purely visual layer (the journey phase) so a character can walk between
 * buildings without inventing a status of its own. Every handler is pure and
 * time is passed in, which is what makes the lifecycle unit-testable.
 */

import type {
  ActivityRecord,
  AgentEvent,
  AgentRecord,
  AgentSnapshot,
  AgentWorldState,
  ConnectionStatus,
  EventSourceKind,
  JourneyKind,
  JourneyPhase,
  ProjectRecord,
  VisualState,
} from './types';
import {
  homeClip,
  nextJourneyStep,
  officeClip,
  summarizeEvent,
} from './presentation';
import type { PersistedWorld } from './storage';

const MAX_SEEN_EVENTS = 400;
const MAX_ACTIVITY = 25;
const MAX_AGENT_ACTIVITY = 8;

export type AgentWorldAction =
  | { type: 'hydrate'; world: PersistedWorld }
  | { type: 'reset' }
  | { type: 'event'; event: AgentEvent; at?: number }
  | { type: 'snapshot'; snapshot: AgentSnapshot; source: EventSourceKind; at?: number }
  | { type: 'connection'; status: ConnectionStatus }
  | { type: 'source'; source: EventSourceKind }
  | { type: 'journey.advance'; agentId: string; from: JourneyPhase; at?: number };

export function initialAgentWorldState(): AgentWorldState {
  return {
    agents: {},
    order: [],
    projects: {},
    visual: {},
    activity: [],
    seenEventIds: [],
    lastSequence: {},
    connection: 'idle',
    source: 'none',
  };
}

/** Where an agent belongs when no journey is running. */
export function settleVisual(agent: AgentRecord): VisualState {
  const atDesk = agent.status === 'working' || agent.status === 'paused';
  if (atDesk) {
    return {
      clip: officeClip(agent),
      location: 'office',
      phase: 'work',
      startedAt: 0,
    };
  }
  return {
    clip: homeClip(agent.status),
    location: 'apartment',
    phase: 'home',
    startedAt: 0,
  };
}

function startJourney(
  journey: JourneyKind,
  phase: JourneyPhase,
  at: number,
): VisualState {
  return {
    journey,
    phase,
    clip: 'walk',
    location:
      phase === 'commute' || phase === 'commute-home' ? 'commuting' : journey === 'to-office' ? 'apartment' : 'office',
    startedAt: at,
  };
}

function firstOfficePhase(visual: VisualState | undefined): JourneyPhase {
  if (!visual) return 'wake';
  if (visual.location === 'office') return 'work';
  if (visual.location === 'commuting') return 'commute';
  return 'wake';
}

function firstHomePhase(visual: VisualState | undefined): JourneyPhase {
  if (!visual) return 'home';
  if (visual.location === 'apartment') return 'home';
  if (visual.location === 'commuting') return 'commute-home';
  return 'leave-desk';
}

function placeholderAgent(agentId: string, event: AgentEvent, at: number): AgentRecord {
  return {
    id: agentId,
    name: event.agent?.name ?? `Agent ${agentId}`,
    provider: event.agent?.provider ?? 'unknown',
    profileId: event.agent?.profileId ?? '',
    appearance: event.agent?.appearance ?? {},
    status: 'idle',
    location: 'apartment',
    recentActivity: [],
    registeredAt: new Date(at).toISOString(),
  };
}

function mergeExecution(
  previous: AgentRecord['currentExecution'],
  incoming: AgentRecord['currentExecution'],
): AgentRecord['currentExecution'] {
  if (!incoming) return previous;
  if (!previous) return incoming;
  return {
    ...previous,
    ...incoming,
    task: incoming.task ?? previous.task,
    projectId: incoming.projectId ?? previous.projectId,
    startedAt: incoming.startedAt ?? previous.startedAt,
  };
}

function updateSequence(
  state: AgentWorldState,
  agentId: string,
  sequence: number | undefined,
): { seenEventIds: string[]; lastSequence: Record<string, number> } {
  const seenEventIds = [...state.seenEventIds];
  const lastSequence = { ...state.lastSequence };
  if (sequence != null) lastSequence[agentId] = sequence;
  return { seenEventIds, lastSequence };
}

function activityFor(
  state: AgentWorldState,
  agent: AgentRecord,
  event: AgentEvent,
  at: number,
): { activity: ActivityRecord[]; agentActivity: ActivityRecord[] } {
  if (event.type === 'agent.execution.progress') {
    return { activity: state.activity, agentActivity: agent.recentActivity };
  }
  const summary =
    event.message ||
    summarizeEvent({
      event,
      agentName: agent.name,
      task: event.execution?.task ?? agent.currentExecution?.task,
      project: event.project?.name ?? agent.project?.name,
    });
  const record: ActivityRecord = {
    id: event.id,
    at: new Date(at).toISOString(),
    type: event.type,
    summary,
  };
  return {
    activity: [record, ...state.activity].slice(0, MAX_ACTIVITY),
    agentActivity: [record, ...agent.recentActivity].slice(0, MAX_AGENT_ACTIVITY),
  };
}

function presentationUpdate(
  existing: AgentRecord,
  incoming: AgentRecord | undefined,
): AgentRecord {
  if (!incoming) return existing;
  return {
    ...existing,
    name: incoming.name || existing.name,
    provider: incoming.provider || existing.provider,
    profileId: incoming.profileId || existing.profileId,
    appearance: Object.keys(incoming.appearance).length
      ? incoming.appearance
      : existing.appearance,
    project: incoming.project ?? existing.project,
    conversationUrl: incoming.conversationUrl ?? existing.conversationUrl,
    profileUrl: incoming.profileUrl ?? existing.profileUrl,
    registeredAt: incoming.registeredAt ?? existing.registeredAt,
    updatedAt: incoming.updatedAt ?? existing.updatedAt,
  };
}

function applyEvent(
  state: AgentWorldState,
  event: AgentEvent,
  at: number,
): AgentWorldState {
  if (state.seenEventIds.includes(event.id)) return state;
  const agentId = event.agentId ?? event.agent?.id;
  if (!agentId) return state;

  const previousAgent = state.agents[agentId];
  const sequence = event.sequence;
  if (
    sequence != null &&
    state.lastSequence[agentId] != null &&
    sequence <= state.lastSequence[agentId]
  ) {
    // An older event arrived after a newer one. Drop it rather than replay a
    // stale state over the current one.
    return state;
  }

  let agent: AgentRecord = previousAgent
    ? { ...previousAgent, recentActivity: [...previousAgent.recentActivity] }
    : event.agent
      ? { ...event.agent, recentActivity: [...event.agent.recentActivity] }
      : placeholderAgent(agentId, event, at);

  if (event.type === 'agent.registered' && event.agent) {
    const mergedActivity = [...event.agent.recentActivity, ...agent.recentActivity]
      .filter((entry, index, list) => list.findIndex((other) => other.id === entry.id) === index)
      .slice(0, MAX_AGENT_ACTIVITY);
    agent = {
      ...event.agent,
      // Registration is identity information. If the agent already exists
      // (for example, its execution event arrived first), keep the live
      // status and execution rather than replaying the older registration.
      status: previousAgent?.status ?? event.agent.status,
      location: previousAgent?.location ?? event.agent.location,
      currentExecution: event.agent.currentExecution ?? previousAgent?.currentExecution,
      lastCompletedExecution:
        event.agent.lastCompletedExecution ?? previousAgent?.lastCompletedExecution,
      recentActivity: mergedActivity,
    };
  }

  if (event.project) agent.project = event.project;
  let visual: VisualState = state.visual[agentId] ?? settleVisual(agent);
  const nowIso = new Date(at).toISOString();

  switch (event.type) {
    case 'agent.registered': {
      if (!previousAgent) {
        agent.status = event.status ?? agent.status;
        agent.location = 'apartment';
        visual = settleVisual(agent);
      }
      break;
    }
    case 'agent.started': {
      agent.status = event.status === 'working' ? 'working' : 'starting';
      agent.location = 'apartment';
      visual = settleVisual(agent);
      break;
    }
    case 'agent.idle': {
      agent.status = 'idle';
      agent.location = 'apartment';
      const phase = firstHomePhase(visual);
      visual =
        phase === 'home'
          ? settleVisual(agent)
          : startJourney('to-home', phase, at);
      break;
    }
    case 'agent.updated': {
      agent = presentationUpdate(agent, event.agent);
      break;
    }
    case 'agent.execution.started': {
      agent.status = 'working';
      agent.location = 'office';
      agent.currentExecution = mergeExecution(
        agent.currentExecution,
        event.execution ?? {
          id: `execution:${event.id}`,
          startedAt: event.occurredAt,
          projectId: event.project?.id ?? agent.project?.id,
        },
      );
      const phase = firstOfficePhase(visual);
      visual = phase === 'work' ? settleVisual(agent) : startJourney('to-office', phase, at);
      break;
    }
    case 'agent.execution.progress': {
      agent.status = event.status ?? 'working';
      agent.currentExecution = mergeExecution(agent.currentExecution, event.execution);
      if (event.execution?.projectId && !agent.project) {
        agent.project = {
          id: event.execution.projectId,
          name: event.execution.projectId,
        };
      }
      if (agent.status === 'paused') {
        agent.location = 'office';
        visual = { ...visual, location: 'office', phase: 'work', clip: 'think', journey: undefined };
      } else if (visual.location === 'office') {
        agent.status = agent.status === 'starting' ? 'working' : agent.status;
        visual = { ...settleVisual(agent) };
      } else {
        const phase = firstOfficePhase(visual);
        visual = startJourney('to-office', phase === 'work' ? 'wake' : phase, at);
      }
      break;
    }
    case 'agent.execution.paused': {
      agent.status = 'paused';
      agent.location = 'office';
      agent.currentExecution = mergeExecution(agent.currentExecution, event.execution);
      visual = {
        ...visual,
        location: 'office',
        phase: 'work',
        clip: 'think',
        journey: undefined,
      };
      break;
    }
    case 'agent.execution.completed': {
      const completed = mergeExecution(agent.currentExecution, event.execution);
      agent.status = 'completed';
      agent.location = 'apartment';
      agent.lastCompletedExecution = {
        ...(completed ?? {
          id: `execution:${event.id}`,
          task: event.message,
          projectId: event.project?.id ?? agent.project?.id,
        }),
        completedAt: event.execution?.completedAt ?? nowIso,
        progress: 1,
      };
      agent.currentExecution = undefined;
      const phase = firstHomePhase(visual);
      visual = phase === 'home' ? settleVisual(agent) : startJourney('to-home', phase, at);
      break;
    }
    case 'agent.execution.failed': {
      const failed = mergeExecution(agent.currentExecution, event.execution);
      agent.status = 'failed';
      agent.location = 'apartment';
      agent.lastCompletedExecution = {
        ...(failed ?? {
          id: `execution:${event.id}`,
          task: event.message,
          projectId: event.project?.id ?? agent.project?.id,
        }),
        completedAt: event.execution?.completedAt ?? nowIso,
        error: event.execution?.error || event.message || 'Execution failed',
      };
      agent.currentExecution = undefined;
      const phase = firstHomePhase(visual);
      visual = phase === 'home' ? settleVisual(agent) : startJourney('to-home', phase, at);
      break;
    }
    case 'agent.execution.cancelled': {
      const cancelled = mergeExecution(agent.currentExecution, event.execution);
      agent.status = 'idle';
      agent.location = 'apartment';
      if (cancelled) {
        agent.lastCompletedExecution = {
          ...cancelled,
          completedAt: event.execution?.completedAt ?? nowIso,
        };
      }
      agent.currentExecution = undefined;
      const phase = firstHomePhase(visual);
      visual = phase === 'home' ? settleVisual(agent) : startJourney('to-home', phase, at);
      break;
    }
    case 'agent.disconnected': {
      agent.status = 'disconnected';
      agent.location = 'apartment';
      const phase = firstHomePhase(visual);
      visual = phase === 'home' ? settleVisual(agent) : startJourney('to-home', phase, at);
      break;
    }
    default: {
      const exhaustive: never = event.type;
      return exhaustive;
    }
  }

  const { activity, agentActivity } = activityFor(state, agent, event, at);
  agent.recentActivity = agentActivity;
  agent.updatedAt = nowIso;

  const order = state.order.includes(agentId) ? state.order : [...state.order, agentId];
  const { seenEventIds, lastSequence } = updateSequence(state, agentId, sequence);
  if (!seenEventIds.includes(event.id)) seenEventIds.push(event.id);

  return {
    ...state,
    agents: { ...state.agents, [agentId]: agent },
    order,
    visual: { ...state.visual, [agentId]: visual },
    activity,
    seenEventIds: seenEventIds.slice(-MAX_SEEN_EVENTS),
    lastSequence,
    lastEventAt: at,
  };
}

function applySnapshot(
  state: AgentWorldState,
  snapshot: AgentSnapshot,
  source: EventSourceKind,
  at: number,
): AgentWorldState {
  const agents: Record<string, AgentRecord> = {};
  const visual: Record<string, VisualState> = {};
  const incomingOrder: string[] = [];
  const projects = { ...state.projects };

  for (const agent of snapshot.agents) {
    agents[agent.id] = agent;
    incomingOrder.push(agent.id);
    const previous = state.agents[agent.id];
    const samePlace =
      previous &&
      previous.status === agent.status &&
      previous.location === agent.location &&
      state.visual[agent.id];
    visual[agent.id] = samePlace ? state.visual[agent.id] : settleVisual(agent);
    if (agent.project) projects[agent.project.id] = agent.project;
  }
  for (const project of snapshot.projects) {
    projects[project.id] = project;
  }

  const order = [
    ...state.order.filter((agentId) => agentId in agents),
    ...incomingOrder.filter((agentId) => !state.order.includes(agentId)),
  ];

  return {
    ...state,
    agents,
    order,
    projects,
    visual,
    source,
    lastEventAt: at,
  };
}

function advanceJourney(
  state: AgentWorldState,
  agentId: string,
  from: JourneyPhase,
  at: number,
): AgentWorldState {
  const agent = state.agents[agentId];
  const visual = state.visual[agentId];
  if (!agent || !visual || !visual.journey || visual.phase !== from) return state;
  const next = nextJourneyStep(visual.journey, from);
  if (!next) {
    return {
      ...state,
      visual: { ...state.visual, [agentId]: settleVisual(agent) },
    };
  }
  const settled = next.phase === 'work' || next.phase === 'home';
  const nextVisual: VisualState = settled
    ? settleVisual(agent)
    : {
        ...visual,
        phase: next.phase,
        location: next.location,
        clip: next.clip,
        startedAt: at,
      };
  return { ...state, visual: { ...state.visual, [agentId]: nextVisual } };
}

export function agentWorldReducer(
  state: AgentWorldState,
  action: AgentWorldAction,
): AgentWorldState {
  const at = 'at' in action && action.at != null ? action.at : Date.now();
  switch (action.type) {
    case 'hydrate': {
      const agents: Record<string, AgentRecord> = {};
      const visual: Record<string, VisualState> = {};
      for (const agent of action.world.agents) {
        agents[agent.id] = agent;
        visual[agent.id] = settleVisual(agent);
      }
      const projects: Record<string, ProjectRecord> = {};
      for (const project of action.world.projects) {
        projects[project.id] = project;
      }
      const hydratedOrder = [
        ...action.world.order.filter((agentId, index, list) => (
          agentId in agents && list.indexOf(agentId) === index
        )),
        ...Object.keys(agents).filter((agentId) => !action.world.order.includes(agentId)),
      ];
      return {
        ...initialAgentWorldState(),
        agents,
        visual,
        order: hydratedOrder,
        projects,
        activity: action.world.activity,
        lastEventAt: action.world.lastEventAt,
      };
    }
    case 'reset':
      return initialAgentWorldState();
    case 'event':
      return applyEvent(state, action.event, at);
    case 'snapshot':
      return applySnapshot(state, action.snapshot, action.source, at);
    case 'connection':
      return state.connection === action.status
        ? state
        : { ...state, connection: action.status };
    case 'source':
      return state.source === action.source ? state : { ...state, source: action.source };
    case 'journey.advance':
      return advanceJourney(state, action.agentId, action.from, at);
    default:
      return state;
  }
}

/** Selectors kept next to the reducer so views share one ordering rule. */
export function orderedAgents(state: AgentWorldState): AgentRecord[] {
  return state.order
    .map((agentId) => state.agents[agentId])
    .filter((agent): agent is AgentRecord => Boolean(agent));
}

export function latestActivity(state: AgentWorldState): ActivityRecord | undefined {
  return state.activity[0];
}