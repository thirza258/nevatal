/**
 * Preview data.
 *
 * This is the only place a status is produced by a timer, and it exists solely
 * so the world can be inspected before an agent runtime is attached. The UI
 * labels the source `Preview` everywhere and never presents it as live.
 *
 * The studio's project catalogue is the source of the cast: every project in
 * `src/data/projects.ts` gets one Claude profile, so the preview shows the
 * whole studio rather than a hand-picked sample. A new project therefore
 * appears automatically, using a neutral idle profile until it is curated.
 */

import type { Project } from '../../data/projects';
import { PROJECTS } from '../../data/projects';
import type {
  Accessory,
  ActivityRecord,
  AgentEvent,
  AgentEventType,
  AgentRecord,
  AgentSnapshot,
  ConnectionStatus,
  ExecutionRecord,
  ProjectRecord,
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

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const PALETTES = ['ember', 'ocean', 'moss', 'dusk', 'sand', 'rose', 'slate', 'mint'] as const;

type PreviewStatus = 'working' | 'paused' | 'idle' | 'failed' | 'disconnected';

interface PreviewOverride {
  task: string;
  palette: string;
  accessory?: Accessory;
  /** Progress of the current execution, for `working` and `paused`. */
  progress?: number;
  /** Minutes since the current execution started. */
  startedMinutesAgo?: number;
  /** Minutes since the last execution finished, for `idle` and `failed`. */
  completedMinutesAgo?: number;
  /** Length of the last execution, for `idle` and `failed`. */
  durationMinutes?: number;
  error?: string;
}

interface PreviewProfile {
  slug: string;
  name: string;
  status: PreviewStatus;
  task: string;
  palette: string;
  accessory: Accessory;
  progress: number;
  startedMinutesAgo: number;
  completedMinutesAgo: number;
  durationMinutes: number;
  error?: string;
}

/**
 * Curated cast, one entry per current project slug. Projects added later fall
 * back to an idle profile so the world never silently drops a project.
 */
const PREVIEW_OVERRIDES: Record<string, PreviewOverride> = {
  'ai-hub': {
    task: 'Polish the streaming response cards',
    palette: 'ember',
    accessory: 'headphones',
    progress: 0.35,
    startedMinutesAgo: 11,
  },
  chattydesk: {
    task: 'Unify the provider picker',
    palette: 'ocean',
    progress: 0.42,
    startedMinutesAgo: 18,
  },
  recommendica: {
    task: 'Evaluate the citation ranker',
    palette: 'moss',
    accessory: 'glasses',
    progress: 0.55,
    startedMinutesAgo: 24,
  },
  noelle: {
    task: 'Profile local models on the test rig',
    palette: 'sand',
    progress: 0.28,
    startedMinutesAgo: 9,
  },
  ragreader: {
    task: 'Compare the hybrid retrieval runs',
    palette: 'dusk',
    accessory: 'glasses',
    completedMinutesAgo: 95,
    durationMinutes: 46,
  },
  'crag-multihop': {
    task: 'Add a reranking ablation',
    palette: 'slate',
    progress: 0.61,
    startedMinutesAgo: 33,
  },
  divinityai: {
    task: 'Index the new hadith collection',
    palette: 'rose',
    completedMinutesAgo: 160,
    durationMinutes: 38,
  },
  'furina-ml': {
    task: 'Tune the gradient boosting grid',
    palette: 'mint',
    accessory: 'headphones',
    progress: 0.47,
    startedMinutesAgo: 15,
  },
  'mock-interview': {
    task: 'Generate the scoring rubric',
    palette: 'ember',
    accessory: 'glasses',
    completedMinutesAgo: 140,
    durationMinutes: 52,
    error: 'The rubric generator returned malformed JSON',
  },
  pasalva: {
    task: 'Re-verify the statute citations',
    palette: 'rose',
    accessory: 'glasses',
    progress: 0.44,
    startedMinutesAgo: 19,
  },
  quanta: {
    task: 'Backtest the mean-reversion bot',
    palette: 'sand',
    accessory: 'glasses',
    progress: 0.63,
    startedMinutesAgo: 41,
  },
  voltquest: {
    task: 'Record the logic-gate lab',
    palette: 'moss',
    completedMinutesAgo: 210,
    durationMinutes: 34,
  },
  leetbug: {
    task: 'Expand the Rust test cases',
    palette: 'ocean',
    progress: 0.52,
    startedMinutesAgo: 21,
  },
  decalove: {
    task: 'Draft the chapter-two scene',
    palette: 'dusk',
    accessory: 'headphones',
    progress: 0.39,
    startedMinutesAgo: 12,
  },
  'english-practice': {
    task: 'Review the band-8 writing rubric',
    palette: 'rose',
    completedMinutesAgo: 75,
    durationMinutes: 29,
  },
  'gemini-japanese': {
    task: 'Proofread the N3 listening set',
    palette: 'mint',
    accessory: 'headphones',
    progress: 0.68,
    startedMinutesAgo: 27,
  },
  linghwa: {
    task: 'Proofread the HSK 4 listening set',
    palette: 'mint',
    accessory: 'headphones',
    progress: 0.58,
    startedMinutesAgo: 26,
  },
  'adcontrol-learning': {
    task: 'Draft the GEO course outline',
    palette: 'slate',
  },
  'nevatal-cloud': {
    // cloud.nevatal.id is live on weekends only; a weekday check returns 530.
    task: 'Ship the billing bridge',
    palette: 'ember',
    completedMinutesAgo: 3 * 24 * 60,
    durationMinutes: 180,
  },
  'sdg-country-profiles': {
    task: 'Refresh the World Bank indicators',
    palette: 'ocean',
    accessory: 'glasses',
    completedMinutesAgo: 130,
    durationMinutes: 41,
  },
  'uptime-medics': {
    task: 'Tighten the alert backoff',
    palette: 'sand',
    progress: 0.44,
    startedMinutesAgo: 14,
  },
  'url-shortener': {
    task: 'Audit the click analytics',
    palette: 'moss',
    completedMinutesAgo: 58,
    durationMinutes: 23,
  },
  webisaurus: {
    task: 'Add the Zig comparison',
    palette: 'dusk',
    progress: 0.31,
    startedMinutesAgo: 37,
  },
  genshinwallcraft: {
    task: 'Rebuild the wallpaper pipeline',
    palette: 'slate',
    completedMinutesAgo: 180,
    durationMinutes: 61,
    error: 'FFmpeg reported a missing codec',
  },
  'literal-storyboard': {
    task: 'Route the storyteller fallback',
    palette: 'rose',
    accessory: 'headphones',
    progress: 0.73,
    startedMinutesAgo: 23,
  },
  endorbit: {
    task: 'Stress-test the multi-seller checkout',
    palette: 'ocean',
    completedMinutesAgo: 84,
    durationMinutes: 33,
  },
  dinnerbits: {
    task: 'Balance the six-flavour engine',
    palette: 'sand',
    progress: 0.36,
    startedMinutesAgo: 13,
  },
  videotex: {
    task: 'Recover the transcoding queue',
    palette: 'mint',
  },
};

const now = () => Date.now();
const iso = (offsetMs = 0) => new Date(now() + offsetMs).toISOString();

/**
 * Project names double as agent names. Long names do not fit the room tag, so
 * they fall back to the studio name with an ellipsis; the roster and details
 * still carry the full project name.
 */
const MAX_AGENT_NAME_LENGTH = 16;

function agentNameFor(projectName: string): string {
  return projectName.length <= MAX_AGENT_NAME_LENGTH ? projectName : 'Nevatal...';
}

/**
 * The preview has no runtime, so each non-pinned agent picks a status at
 * random. Weighting duplicates keeps the world mostly busy without making the
 * status distribution look uniform.
 */
const PREVIEW_STATUS_WEIGHTS: PreviewStatus[] = [
  'working',
  'working',
  'working',
  'paused',
  'idle',
  'idle',
  'failed',
  'disconnected',
];

/** cloud.nevatal.id is weekend-only; keep it idle even in random preview data. */
const PINNED_PREVIEW_STATUS: Record<string, PreviewStatus> = {
  'nevatal-cloud': 'idle',
};

function randomPreviewStatus(): PreviewStatus {
  return PREVIEW_STATUS_WEIGHTS[Math.floor(Math.random() * PREVIEW_STATUS_WEIGHTS.length)];
}

function jitterProgress(value: number): number {
  const jittered = value + (Math.random() - 0.5) * 0.2;
  return Math.round(Math.min(0.95, Math.max(0.05, jittered)) * 100) / 100;
}

function previewProfileFor(project: Project, index: number): PreviewProfile {
  const override = PREVIEW_OVERRIDES[project.slug];
  return {
    slug: project.slug,
    // A project without a curated persona still gets a visible, honest entry.
    name: agentNameFor(project.name),
    status: PINNED_PREVIEW_STATUS[project.slug] ?? randomPreviewStatus(),
    task: override?.task ?? `Review ${project.name}`,
    palette: override?.palette ?? PALETTES[index % PALETTES.length],
    accessory: override?.accessory ?? 'none',
    progress: override?.progress ?? 0,
    startedMinutesAgo: override?.startedMinutesAgo ?? 8 + index * 2,
    completedMinutesAgo: override?.completedMinutesAgo ?? 90 + index * 7,
    durationMinutes: override?.durationMinutes ?? 25 + (index % 40),
    ...(override?.error ? { error: override.error } : {}),
  };
}

function activity(id: string, summary: string, offsetMs: number): ActivityRecord {
  return { id, at: iso(offsetMs), type: 'agent.snapshot', summary };
}

function projectRecordFor(project: Project): ProjectRecord {
  return {
    id: `project-${project.slug}`,
    name: project.name,
    ...(project.url ? { url: project.url } : {}),
  };
}

function buildAgent(profile: PreviewProfile, project: Project, index: number): AgentRecord {
  const projectRecord = projectRecordFor(project);
  const base = {
    id: `agent-${profile.slug}`,
    name: profile.name,
    provider: 'claude',
    profileId: `profile-${profile.slug}`,
    appearance: { palette: profile.palette, accessory: profile.accessory },
    project: projectRecord,
    registeredAt: iso(-(3 + index) * DAY_MS),
  };

  if (profile.status === 'working' || profile.status === 'paused') {
    const startedOffset = -(profile.startedMinutesAgo + Math.floor(Math.random() * 9)) * MINUTE_MS;
    const recentActivity: ActivityRecord[] = [
      activity(
        `preview-${profile.slug}-started`,
        `${profile.name} started ${profile.task}.`,
        startedOffset,
      ),
    ];
    if (profile.status === 'paused') {
      recentActivity.unshift(
        activity(
          `preview-${profile.slug}-paused`,
          `${profile.name} paused while waiting for a review.`,
          -2 * MINUTE_MS,
        ),
      );
    }

    const currentExecution: ExecutionRecord = {
      id: `exec-${profile.slug}-1`,
      task: profile.task,
      projectId: projectRecord.id,
      progress: jitterProgress(profile.progress),
      startedAt: iso(startedOffset),
    };

    return {
      ...base,
      status: profile.status,
      location: 'office',
      currentExecution,
      recentActivity,
      updatedAt: iso(-2 * MINUTE_MS),
    };
  }

  if (profile.status === 'idle' || profile.status === 'failed') {
    const completedOffset = -profile.completedMinutesAgo * MINUTE_MS;
    const startedOffset = completedOffset - profile.durationMinutes * MINUTE_MS;
    const completedAt = iso(completedOffset);
    const completedTask = {
      id: `exec-${profile.slug}-0`,
      task: profile.task,
      projectId: projectRecord.id,
      startedAt: iso(startedOffset),
      completedAt,
      ...(profile.status === 'failed' && profile.error ? { error: profile.error } : {}),
      ...(profile.status === 'idle' ? { progress: 1 } : {}),
    };

    return {
      ...base,
      status: profile.status,
      location: 'apartment',
      lastCompletedExecution: completedTask,
      recentActivity: [
        activity(
          `preview-${profile.slug}-${profile.status}`,
          `${profile.name} ${profile.status === 'failed' ? 'failed' : 'completed'} ${profile.task}.`,
          completedOffset,
        ),
      ],
      updatedAt: completedAt,
    };
  }

  const disconnectedOffset = -18 * 60 * MINUTE_MS;
  return {
    ...base,
    status: 'disconnected',
    location: 'apartment',
    recentActivity: [
      activity(
        `preview-${profile.slug}-disconnected`,
        `${profile.name} disconnected.`,
        disconnectedOffset,
      ),
    ],
    updatedAt: iso(disconnectedOffset),
  };
}

/**
 * The public hub is not part of the project catalogue, but it is still part of
 * the studio. Keep one profile for the site itself so the Agent World shows the
 * hub alongside the projects it links to.
 */
const HUB_PROJECT: ProjectRecord = {
  id: 'project-nevatal-hub',
  name: 'Nevatal Hub',
  url: 'https://nevatal.id',
};

function buildHubAgent(): AgentRecord {
  const startedOffset = -7 * MINUTE_MS;
  return {
    id: 'agent-nevatal-hub',
    name: agentNameFor(HUB_PROJECT.name),
    provider: 'claude',
    profileId: 'hub-maintainer',
    appearance: { palette: 'dusk', accessory: 'glasses' },
    project: HUB_PROJECT,
    status: 'working',
    location: 'office',
    currentExecution: {
      id: 'exec-nevatal-hub-1',
      task: 'Polish the Agent World section',
      projectId: HUB_PROJECT.id,
      progress: 0.62,
      startedAt: iso(startedOffset),
    },
    recentActivity: [
      activity(
        'preview-nevatal-hub-started',
        'Nevatal Hub started polishing the Agent World section.',
        startedOffset,
      ),
    ],
    registeredAt: iso(-12 * DAY_MS),
    updatedAt: iso(-MINUTE_MS),
  };
}

export function createDemoSnapshot(): AgentSnapshot {
  const agents = [
    ...PROJECTS.map((project, index) =>
      buildAgent(previewProfileFor(project, index), project, index),
    ),
    buildHubAgent(),
  ];

  return {
    version: 1,
    generatedAt: iso(),
    projects: [...PROJECTS.map(projectRecordFor), HUB_PROJECT],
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
    emit('agent.execution.progress', 'agent-nevatal-hub', {
      execution: { id: 'exec-nevatal-hub-1', task: 'Polish the Agent World section', progress: 0.8 },
      message: 'Nevatal Hub is polishing the Agent World section.',
    });
  },
  (emit) => {
    emit('agent.execution.progress', 'agent-ai-hub', {
      execution: { id: 'exec-ai-hub-1', task: 'Polish the streaming response cards', progress: 0.62 },
      message: 'Nevatal AI Hub is polishing the streaming response cards.',
    });
  },
  (emit) => {
    emit('agent.execution.completed', 'agent-noelle', {
      execution: { id: 'exec-noelle-1', task: 'Profile local models on the test rig', completedAt: iso() },
      message: 'Noelle finished profiling the local models.',
    });
  },
  (emit) => {
    emit('agent.idle', 'agent-noelle');
  },
  (emit) => {
    emit('agent.execution.progress', 'agent-recommendica', {
      status: 'working',
      execution: { id: 'exec-recommendica-1', task: 'Evaluate the citation ranker', progress: 0.8 },
      message: 'Recommendica resumed the citation ranker.',
    });
  },
  (emit) => {
    emit('agent.execution.completed', 'agent-recommendica', {
      execution: { id: 'exec-recommendica-1', task: 'Evaluate the citation ranker', completedAt: iso() },
    });
  },
  (emit) => {
    emit('agent.execution.started', 'agent-ragreader', {
      execution: {
        id: 'exec-ragreader-1',
        task: 'Compare the hybrid retrieval runs',
        projectId: 'project-ragreader',
        startedAt: iso(),
        progress: 0.05,
      },
    });
  },
  (emit) => {
    emit('agent.execution.started', 'agent-mock-interview', {
      execution: {
        id: 'exec-mock-interview-1',
        task: 'Retry the scoring rubric',
        projectId: 'project-mock-interview',
        startedAt: iso(),
        progress: 0.1,
      },
    });
  },
  (emit) => {
    emit('agent.execution.failed', 'agent-mock-interview', {
      execution: {
        id: 'exec-mock-interview-1',
        task: 'Retry the scoring rubric',
        completedAt: iso(),
        error: 'The rubric generator returned malformed JSON',
      },
    });
  },
  (emit) => {
    emit('agent.execution.progress', 'agent-ragreader', {
      execution: { id: 'exec-ragreader-1', task: 'Compare the hybrid retrieval runs', progress: 0.5 },
    });
  },
  (emit) => {
    emit('agent.execution.completed', 'agent-ai-hub', {
      execution: { id: 'exec-ai-hub-1', task: 'Polish the streaming response cards', completedAt: iso() },
    });
  },
  (emit) => {
    emit('agent.idle', 'agent-ai-hub');
    emit('agent.execution.completed', 'agent-ragreader', {
      execution: {
        id: 'exec-ragreader-1',
        task: 'Compare the hybrid retrieval runs',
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