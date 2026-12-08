/**
 * Preview data.
 *
 * This is the only place a status is produced by a timer, and it exists solely
 * so the world can be inspected before an agent runtime is attached. The UI
 * labels the source `Preview` everywhere and never presents it as live.
 */

import type {
  AgentEvent,
  AgentEventType,
  AgentRecord,
  AgentSnapshot,
  ActivityRecord,
  ConnectionStatus,
  ExecutionRecord,
} from './types';

export interface DemoHandlers {
  onStatus: (status: ConnectionStatus) => void;
  onEvent: (event: AgentEvent) => void;
  onSnapshot?: (snapshot: AgentSnapshot) => void;
}

export interface DemoTransport {
  connect: (handlers: DemoHandlers) => void;
  disconnect: () => void;
}

const now = () => Date.now();
const iso = (offsetMs = 0) => new Date(now() + offsetMs).toISOString();

function activity(id: string, summary: string, offsetMs: number): ActivityRecord {
  return { id, at: iso(offsetMs), type: 'agent.snapshot', summary };
}

function execution(
  id: string,
  task: string,
  projectId: string,
  progress: number,
  startedOffsetMs: number,
): ExecutionRecord {
  return {
    id,
    task,
    projectId,
    progress,
    startedAt: iso(startedOffsetMs),
  };
}

export function createDemoSnapshot(): AgentSnapshot {
  const agents: AgentRecord[] = [
    {
      id: 'agent-maya',
      name: 'Maya',
      provider: 'claude',
      profileId: 'profile-maya',
      appearance: { palette: 'ember', accessory: 'headphones' },
      project: { id: 'project-cloud', name: 'Nevatal Cloud' },
      status: 'working',
      location: 'office',
      currentExecution: execution(
        'exec-maya-1',
        'Ship the billing bridge',
        'project-cloud',
        0.35,
        -11 * 60_000,
      ),
      recentActivity: [activity('demo-a1', 'Maya started the billing bridge.', -11 * 60_000)],
      registeredAt: iso(-40 * 24 * 3_600_000),
      updatedAt: iso(-2 * 60_000),
      conversationUrl: 'https://cloud.nevatal.id',
      profileUrl: 'https://cloud.nevatal.id',
    },
    {
      id: 'agent-kenji',
      name: 'Kenji',
      provider: 'openai',
      profileId: 'profile-kenji',
      appearance: { palette: 'ocean' },
      project: { id: 'project-rag', name: 'RAG Reader' },
      status: 'paused',
      location: 'office',
      currentExecution: execution(
        'exec-kenji-1',
        'Tune the reranker',
        'project-rag',
        0.55,
        -24 * 60_000,
      ),
      recentActivity: [activity('demo-k1', 'Kenji paused while waiting for a review.', -4 * 60_000)],
      registeredAt: iso(-20 * 24 * 3_600_000),
      updatedAt: iso(-4 * 60_000),
    },
    {
      id: 'agent-priya',
      name: 'Priya',
      provider: 'gemini',
      profileId: 'profile-priya',
      appearance: { palette: 'moss', accessory: 'glasses' },
      project: { id: 'project-translate', name: 'Gemini Japanese' },
      status: 'idle',
      location: 'apartment',
      lastCompletedExecution: {
        id: 'exec-priya-0',
        task: 'Proofread lesson 12',
        projectId: 'project-translate',
        progress: 1,
        startedAt: iso(-2 * 3_600_000),
        completedAt: iso(-95 * 60_000),
      },
      recentActivity: [activity('demo-p1', 'Priya completed lesson 12.', -95 * 60_000)],
      registeredAt: iso(-60 * 24 * 3_600_000),
      updatedAt: iso(-95 * 60_000),
    },
    {
      id: 'agent-tomas',
      name: 'Tomas',
      provider: 'openrouter',
      profileId: 'profile-tomas',
      appearance: { palette: 'slate' },
      project: { id: 'project-genshin', name: 'Genshin Wall Gen' },
      status: 'failed',
      location: 'apartment',
      lastCompletedExecution: {
        id: 'exec-tomas-0',
        task: 'Rebuild the wallpaper pipeline',
        projectId: 'project-genshin',
        startedAt: iso(-3 * 3_600_000),
        completedAt: iso(-140 * 60_000),
        error: 'Renderer exited with code 1',
      },
      recentActivity: [activity('demo-t1', 'Tomas failed the wallpaper pipeline.', -140 * 60_000)],
      registeredAt: iso(-8 * 24 * 3_600_000),
      updatedAt: iso(-140 * 60_000),
    },
    {
      id: 'agent-noor',
      name: 'Noor',
      provider: 'claude',
      profileId: 'profile-noor',
      appearance: { palette: 'dusk', accessory: 'glasses' },
      project: { id: 'project-hub', name: 'Nevatal Hub' },
      status: 'working',
      location: 'office',
      currentExecution: execution(
        'exec-noor-1',
        'Redesign the project cards',
        'project-hub',
        0.62,
        -7 * 60_000,
      ),
      recentActivity: [activity('demo-n1', 'Noor started the project card redesign.', -7 * 60_000)],
      registeredAt: iso(-12 * 24 * 3_600_000),
      updatedAt: iso(-60_000),
    },
    {
      id: 'agent-ilya',
      name: 'Ilya',
      provider: 'openai',
      profileId: 'profile-ilya',
      appearance: { palette: 'sand' },
      project: { id: 'project-story', name: 'Literal Storyboard' },
      status: 'disconnected',
      location: 'apartment',
      recentActivity: [activity('demo-i1', 'Ilya disconnected.', -18 * 3_600_000)],
      registeredAt: iso(-30 * 24 * 3_600_000),
      updatedAt: iso(-18 * 3_600_000),
    },
  ];

  return {
    version: 1,
    generatedAt: iso(),
    projects: [
      { id: 'project-cloud', name: 'Nevatal Cloud', url: 'https://cloud.nevatal.id' },
      { id: 'project-rag', name: 'RAG Reader' },
      { id: 'project-translate', name: 'Gemini Japanese' },
      { id: 'project-genshin', name: 'Genshin Wall Gen' },
      { id: 'project-hub', name: 'Nevatal Hub', url: 'https://nevatal.id' },
      { id: 'project-story', name: 'Literal Storyboard' },
    ],
    agents,
  };
}

type Step = (emit: Emit) => void;

interface EmitOptions {
  execution?: ExecutionRecord;
  status?: AgentEvent['status'];
  message?: string;
}

type Emit = (type: AgentEventType, agentId: string, options?: EmitOptions) => void;

const script: Step[] = [
  (emit) => {
    emit('agent.execution.progress', 'agent-maya', {
      execution: { id: 'exec-maya-1', task: 'Ship the billing bridge', progress: 0.7 },
      message: 'Maya is wiring the webhook tests.',
    });
  },
  (emit) => {
    emit('agent.execution.completed', 'agent-noor', {
      execution: {
        id: 'exec-noor-1',
        task: 'Redesign the project cards',
        completedAt: iso(),
      },
      message: 'Noor finished the project card redesign.',
    });
  },
  (emit) => {
    emit('agent.idle', 'agent-noor');
  },
  (emit) => {
    emit('agent.execution.progress', 'agent-kenji', {
      status: 'working',
      execution: { id: 'exec-kenji-1', task: 'Tune the reranker', progress: 0.8 },
      message: 'Kenji resumed the reranker tuning.',
    });
  },
  (emit) => {
    emit('agent.execution.completed', 'agent-kenji', {
      execution: { id: 'exec-kenji-1', task: 'Tune the reranker', completedAt: iso() },
    });
  },
  (emit) => {
    emit('agent.execution.started', 'agent-priya', {
      execution: {
        id: 'exec-priya-1',
        task: 'Translate the onboarding guide',
        projectId: 'project-translate',
        startedAt: iso(),
        progress: 0.05,
      },
    });
  },
  (emit) => {
    emit('agent.execution.started', 'agent-tomas', {
      execution: {
        id: 'exec-tomas-1',
        task: 'Retry the wallpaper pipeline',
        projectId: 'project-genshin',
        startedAt: iso(),
        progress: 0.1,
      },
    });
  },
  (emit) => {
    emit('agent.execution.failed', 'agent-tomas', {
      execution: {
        id: 'exec-tomas-1',
        task: 'Retry the wallpaper pipeline',
        completedAt: iso(),
        error: 'FFmpeg reported a missing codec',
      },
    });
  },
  (emit) => {
    emit('agent.execution.progress', 'agent-priya', {
      execution: { id: 'exec-priya-1', task: 'Translate the onboarding guide', progress: 0.5 },
    });
  },
  (emit) => {
    emit('agent.execution.completed', 'agent-maya', {
      execution: { id: 'exec-maya-1', task: 'Ship the billing bridge', completedAt: iso() },
    });
  },
  (emit) => {
    emit('agent.idle', 'agent-maya');
    emit('agent.execution.completed', 'agent-priya', {
      execution: {
        id: 'exec-priya-1',
        task: 'Translate the onboarding guide',
        completedAt: iso(),
      },
    });
  },
];

const STEP_INTERVAL_MS = 6_000;
const RESTART_INTERVAL_MS = 9_000;

export function createDemoTransport(): DemoTransport {
  let handlers: DemoHandlers | undefined;
  let timers: ReturnType<typeof setTimeout>[] = [];
  let stopped = true;
  let sequence = 100;
  let counter = 0;
  let stepIndex = 0;

  const schedule = (callback: () => void, delay: number) => {
    const timer = setTimeout(() => {
      timers = timers.filter((entry) => entry !== timer);
      if (!stopped) callback();
    }, delay);
    timers.push(timer);
  };

  const emit: Emit = (type, agentId, options = {}) => {
    if (!handlers || stopped) return;
    sequence += 1;
    counter += 1;
    handlers.onEvent({
      id: `demo-event-${counter}`,
      type,
      occurredAt: iso(),
      sequence,
      agentId,
      ...(options.execution ? { execution: options.execution } : {}),
      ...(options.status ? { status: options.status } : {}),
      ...(options.message ? { message: options.message } : {}),
    });
  };

  const runStep = () => {
    if (!handlers || stopped) return;
    const step = script[stepIndex];
    step(emit);
    stepIndex += 1;
    if (stepIndex >= script.length) {
      schedule(() => {
        if (!handlers || stopped) return;
        handlers.onSnapshot?.(createDemoSnapshot());
        stepIndex = 0;
        schedule(runStep, STEP_INTERVAL_MS);
      }, RESTART_INTERVAL_MS);
      return;
    }
    schedule(runStep, STEP_INTERVAL_MS);
  };

  return {
    connect(nextHandlers) {
      handlers = nextHandlers;
      stopped = false;
      stepIndex = 0;
      nextHandlers.onStatus('connecting');
      schedule(() => {
        if (!handlers || stopped) return;
        handlers.onSnapshot?.(createDemoSnapshot());
        handlers.onStatus('live');
        schedule(runStep, STEP_INTERVAL_MS);
      }, 150);
    },
    disconnect() {
      stopped = true;
      handlers = undefined;
      for (const timer of timers) clearTimeout(timer);
      timers = [];
    },
  };
}