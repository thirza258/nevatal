import { describe, expect, it } from 'vitest';
import type {
  AgentEvent,
  AgentRecord,
  AgentSnapshot,
  JourneyPhase,
} from './types';
import {
  agentWorldReducer,
  initialAgentWorldState,
  orderedAgents,
} from './reducer';
import type { PersistedWorld } from './storage';

const iso = '2026-12-08T10:00:00.000Z';
let nextId = 0;

const event = (type: AgentEvent['type'], over: Partial<AgentEvent> = {}): AgentEvent => ({
  id: `evt-${(nextId += 1)}`,
  type,
  occurredAt: iso,
  ...over,
});

const agent = (over: Partial<AgentRecord> = {}): AgentRecord => ({
  id: 'agent-1',
  name: 'Maya',
  provider: 'claude',
  profileId: 'profile-1',
  appearance: { palette: 'ember' },
  project: { id: 'p1', name: 'Nevatal' },
  status: 'idle',
  location: 'apartment',
  recentActivity: [],
  ...over,
});

const registered = (over: Partial<AgentEvent> = {}) =>
  event('agent.registered', { agentId: 'agent-1', agent: agent(), ...over });

function advance(state: ReturnType<typeof initialAgentWorldState>, phases: JourneyPhase[]) {
  return phases.reduce(
    (current, from) =>
      agentWorldReducer(current, {
        type: 'journey.advance',
        agentId: 'agent-1',
        from,
        at: 5_000,
      }),
    state,
  );
}

function workingState(sequence?: number) {
  let state = agentWorldReducer(initialAgentWorldState(), {
    type: 'event',
    event: registered({ sequence }),
    at: 1_000,
  });
  state = agentWorldReducer(state, {
    type: 'event',
    event: event('agent.execution.started', {
      agentId: 'agent-1',
      sequence: sequence != null ? sequence + 1 : undefined,
      execution: { id: 'exec-1', task: 'Ship the billing bridge', startedAt: iso },
    }),
    at: 2_000,
  });
  return advance(state, ['wake', 'walk-out', 'commute', 'enter-office', 'to-desk']);
}

describe('agent lifecycle', () => {
  it('registers an agent idle in its apartment', () => {
    const state = agentWorldReducer(initialAgentWorldState(), {
      type: 'event',
      event: registered(),
      at: 1_000,
    });
    expect(state.agents['agent-1'].status).toBe('idle');
    expect(state.agents['agent-1'].location).toBe('apartment');
    expect(state.visual['agent-1']).toMatchObject({ location: 'apartment', phase: 'home' });
    expect(orderedAgents(state).map((entry) => entry.id)).toEqual(['agent-1']);
  });

  it('walks to the office when a real execution starts', () => {
    let state = agentWorldReducer(initialAgentWorldState(), {
      type: 'event',
      event: registered(),
      at: 1_000,
    });
    state = agentWorldReducer(state, {
      type: 'event',
      event: event('agent.execution.started', {
        agentId: 'agent-1',
        execution: { id: 'exec-1', task: 'Build', startedAt: iso },
      }),
      at: 2_000,
    });
    expect(state.agents['agent-1'].status).toBe('working');
    expect(state.visual['agent-1']).toMatchObject({
      location: 'apartment',
      phase: 'wake',
      journey: 'to-office',
      clip: 'walk',
    });

    const arrived = advance(state, ['wake', 'walk-out', 'commute', 'enter-office', 'to-desk']);
    expect(arrived.visual['agent-1'].location).toBe('office');
    expect(arrived.visual['agent-1'].phase).toBe('work');
    expect(arrived.visual['agent-1'].journey).toBeUndefined();
  });

  it('keeps a paused agent at the desk with a thinking clip', () => {
    const working = workingState();
    const paused = agentWorldReducer(working, {
      type: 'event',
      event: event('agent.execution.paused', { agentId: 'agent-1' }),
      at: 3_000,
    });
    expect(paused.agents['agent-1'].status).toBe('paused');
    expect(paused.visual['agent-1']).toMatchObject({
      location: 'office',
      phase: 'work',
      clip: 'think',
    });
    const resumed = agentWorldReducer(paused, {
      type: 'event',
      event: event('agent.execution.progress', {
        agentId: 'agent-1',
        status: 'working',
        execution: { id: 'exec-1', progress: 0.7 },
      }),
      at: 4_000,
    });
    expect(resumed.agents['agent-1'].status).toBe('working');
    expect(resumed.visual['agent-1'].location).toBe('office');
  });

  it('walks home when the execution completes', () => {
    const working = workingState();
    const completed = agentWorldReducer(working, {
      type: 'event',
      event: event('agent.execution.completed', {
        agentId: 'agent-1',
        execution: { id: 'exec-1', completedAt: iso },
      }),
      at: 3_000,
    });
    expect(completed.agents['agent-1'].status).toBe('completed');
    expect(completed.agents['agent-1'].currentExecution).toBeUndefined();
    expect(completed.agents['agent-1'].lastCompletedExecution?.completedAt).toBe(iso);
    expect(completed.visual['agent-1']).toMatchObject({
      location: 'office',
      phase: 'leave-desk',
      journey: 'to-home',
    });

    const home = advance(completed, [
      'leave-desk',
      'exit-office',
      'commute-home',
      'enter-apartment',
    ]);
    expect(home.visual['agent-1'].location).toBe('apartment');
    expect(home.visual['agent-1'].phase).toBe('home');
    expect(home.visual['agent-1'].journey).toBeUndefined();
  });

  it('records a failure reason and returns home without marking it completed', () => {
    const working = workingState();
    const failed = agentWorldReducer(working, {
      type: 'event',
      event: event('agent.execution.failed', {
        agentId: 'agent-1',
        execution: { id: 'exec-1', error: 'Renderer exited with code 1', completedAt: iso },
      }),
      at: 3_000,
    });
    expect(failed.agents['agent-1'].status).toBe('failed');
    expect(failed.agents['agent-1'].lastCompletedExecution?.error).toBe(
      'Renderer exited with code 1',
    );
    expect(failed.agents['agent-1'].status).not.toBe('completed');
    const home = advance(failed, [
      'leave-desk',
      'exit-office',
      'commute-home',
      'enter-apartment',
    ]);
    expect(home.visual['agent-1'].clip).toBe('sleep');
    expect(home.visual['agent-1'].location).toBe('apartment');
  });

  it('walks home on an idle event from the office', () => {
    const working = workingState();
    const idle = agentWorldReducer(working, {
      type: 'event',
      event: event('agent.idle', { agentId: 'agent-1' }),
      at: 3_000,
    });
    expect(idle.agents['agent-1'].status).toBe('idle');
    expect(idle.visual['agent-1']).toMatchObject({
      phase: 'leave-desk',
      journey: 'to-home',
    });
  });

  it('applies an out-of-order idle event to a commuting character without teleporting', () => {
    let state = agentWorldReducer(initialAgentWorldState(), {
      type: 'event',
      event: registered(),
      at: 1_000,
    });
    state = agentWorldReducer(state, {
      type: 'event',
      event: event('agent.execution.started', { agentId: 'agent-1' }),
      at: 2_000,
    });
    state = advance(state, ['wake', 'walk-out']); // commuting
    const idle = agentWorldReducer(state, {
      type: 'event',
      event: event('agent.idle', { agentId: 'agent-1' }),
      at: 3_000,
    });
    expect(idle.visual['agent-1']).toMatchObject({
      location: 'commuting',
      phase: 'commute-home',
      journey: 'to-home',
    });
  });

  it('preserves the current execution when registration arrives late', () => {
    let state = agentWorldReducer(initialAgentWorldState(), {
      type: 'event',
      event: event('agent.execution.started', {
        agentId: 'late',
        execution: { id: 'exec-late', task: 'Arrived first', startedAt: iso },
      }),
      at: 1_000,
    });
    expect(state.agents.late.status).toBe('working');
    state = agentWorldReducer(state, {
      type: 'event',
      event: event('agent.registered', {
        agentId: 'late',
        agent: agent({ id: 'late', name: 'Late', provider: 'openai', profileId: 'profile-late' }),
      }),
      at: 2_000,
    });
    expect(state.agents.late.name).toBe('Late');
    expect(state.agents.late.provider).toBe('openai');
    expect(state.agents.late.status).toBe('working');
    expect(state.agents.late.currentExecution?.id).toBe('exec-late');
  });
});

describe('event ordering and de-duplication', () => {
  it('ignores a duplicate event id', () => {
    const duplicate = event('agent.idle', { agentId: 'agent-1' });
    const once = agentWorldReducer(initialAgentWorldState(), {
      type: 'event',
      event: registered(),
      at: 1_000,
    });
    const withIdle = agentWorldReducer(once, { type: 'event', event: duplicate, at: 2_000 });
    const twice = agentWorldReducer(withIdle, { type: 'event', event: duplicate, at: 3_000 });
    expect(twice).toBe(withIdle);
  });

  it('ignores an event whose sequence is older than the last applied one', () => {
    const state = agentWorldReducer(initialAgentWorldState(), {
      type: 'event',
      event: registered({ sequence: 10 }),
      at: 1_000,
    });
    const stale = agentWorldReducer(state, {
      type: 'event',
      event: event('agent.idle', { agentId: 'agent-1', sequence: 9 }),
      at: 2_000,
    });
    expect(stale).toBe(state);
    const fresh = agentWorldReducer(state, {
      type: 'event',
      event: event('agent.idle', { agentId: 'agent-1', sequence: 11 }),
      at: 2_000,
    });
    expect(fresh).not.toBe(state);
  });

  it('updates the current execution on progress without a journey', () => {
    const working = workingState();
    const progressed = agentWorldReducer(working, {
      type: 'event',
      event: event('agent.execution.progress', {
        agentId: 'agent-1',
        execution: { id: 'exec-1', progress: 0.75, task: 'New task name' },
      }),
      at: 4_000,
    });
    expect(progressed.agents['agent-1'].currentExecution?.progress).toBe(0.75);
    expect(progressed.agents['agent-1'].currentExecution?.task).toBe('New task name');
    expect(progressed.visual['agent-1'].location).toBe('office');
  });
});

describe('snapshots and restoration', () => {
  const snapshot = (agents: AgentRecord[]): AgentSnapshot => ({
    version: 1,
    generatedAt: iso,
    projects: [],
    agents,
  });

  it('replaces the roster and settles visuals from authoritative state', () => {
    let state = agentWorldReducer(initialAgentWorldState(), {
      type: 'snapshot',
      snapshot: snapshot([
        agent({ id: 'a', name: 'A', status: 'working', location: 'office' }),
        agent({ id: 'b', name: 'B' }),
      ]),
      source: 'live',
      at: 1_000,
    });
    expect(Object.keys(state.agents)).toEqual(['a', 'b']);
    expect(state.visual.a.location).toBe('office');
    expect(state.visual.a.phase).toBe('work');
    expect(state.visual.b.location).toBe('apartment');
    expect(state.source).toBe('live');

    state = agentWorldReducer(state, {
      type: 'snapshot',
      snapshot: snapshot([agent({ id: 'a', name: 'A', status: 'working', location: 'office' })]),
      source: 'live',
      at: 2_000,
    });
    expect(Object.keys(state.agents)).toEqual(['a']);
    expect(state.order).toEqual(['a']);
    expect(state.visual.b).toBeUndefined();
  });

  it('does not replay a journey when the same place is reconciled', () => {
    const first = agentWorldReducer(initialAgentWorldState(), {
      type: 'snapshot',
      snapshot: snapshot([agent({ status: 'working', location: 'office' })]),
      source: 'live',
      at: 1_000,
    });
    const visualBefore = first.visual['agent-1'];
    const second = agentWorldReducer(first, {
      type: 'snapshot',
      snapshot: snapshot([agent({ status: 'working', location: 'office' })]),
      source: 'live',
      at: 2_000,
    });
    expect(second.visual['agent-1']).toBe(visualBefore);
  });

  it('hydrates settled positions from storage without starting journeys', () => {
    const world: PersistedWorld = {
      version: 1,
      savedAt: iso,
      agents: [
        agent({ id: 'worker', status: 'working', location: 'office' }),
        agent({ id: 'sleeper', status: 'idle', location: 'apartment' }),
      ],
      order: ['worker', 'sleeper'],
      projects: [{ id: 'p1', name: 'Nevatal' }],
      activity: [],
    };
    const state = agentWorldReducer(initialAgentWorldState(), { type: 'hydrate', world });
    expect(state.visual.worker).toMatchObject({ phase: 'work', location: 'office' });
    expect(state.visual.worker.journey).toBeUndefined();
    expect(state.visual.sleeper).toMatchObject({ phase: 'home', location: 'apartment' });
    expect(state.projects.p1.name).toBe('Nevatal');
  });
});

describe('activity', () => {
  it('caps the global and per-agent feeds', () => {
    let state = agentWorldReducer(initialAgentWorldState(), {
      type: 'event',
      event: registered(),
      at: 1_000,
    });
    for (let index = 0; index < 30; index += 1) {
      state = agentWorldReducer(state, {
        type: 'event',
        event: event('agent.idle', { agentId: 'agent-1' }),
        at: 2_000 + index,
      });
    }
    expect(state.activity.length).toBe(25);
    expect(state.agents['agent-1'].recentActivity.length).toBe(8);
  });

  it('does not flood the feed with progress ticks', () => {
    const working = workingState();
    const before = working.activity.length;
    const progressed = agentWorldReducer(working, {
      type: 'event',
      event: event('agent.execution.progress', {
        agentId: 'agent-1',
        execution: { id: 'exec-1', progress: 0.9 },
      }),
      at: 4_000,
    });
    expect(progressed.activity.length).toBe(before);
  });
});