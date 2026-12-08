/**
 * Ingest boundary.
 *
 * Everything that arrives from an agent runtime — a snapshot over HTTP or an
 * event over SSE/WebSocket — is untrusted. These helpers whitelist the fields
 * the world understands, drop everything else (including anything that looks
 * like a credential), bound string sizes and refuse unsafe URLs.
 */

import type {
  ActivityRecord,
  AgentEvent,
  AgentEventType,
  AgentLocation,
  AgentRecord,
  AgentSnapshot,
  AgentStatus,
  CharacterAppearance,
  ExecutionRecord,
  ProjectRecord,
} from './types';
import { SAFE_COLOR, isAccessory } from './palette';
import { safeUrl } from './presentation';

const EVENT_TYPES: AgentEventType[] = [
  'agent.registered',
  'agent.started',
  'agent.idle',
  'agent.updated',
  'agent.execution.started',
  'agent.execution.progress',
  'agent.execution.paused',
  'agent.execution.completed',
  'agent.execution.failed',
  'agent.execution.cancelled',
  'agent.disconnected',
];

const STATUSES: AgentStatus[] = [
  'idle',
  'starting',
  'working',
  'paused',
  'completed',
  'failed',
  'disconnected',
];

const LOCATIONS: AgentLocation[] = ['apartment', 'commuting', 'office'];

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function text(value: unknown, maximum: number): string {
  if (typeof value !== 'string') return '';
  let cleaned = '';
  for (const character of value) {
    const code = character.codePointAt(0) ?? 0;
    cleaned += code < 32 || code === 127 ? ' ' : character;
  }
  return cleaned.replace(/\s+/g, ' ').trim().slice(0, maximum);
}

function number(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function isoOrUndefined(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function isAgentStatus(value: unknown): value is AgentStatus {
  return typeof value === 'string' && (STATUSES as string[]).includes(value);
}

export function isAgentLocation(value: unknown): value is AgentLocation {
  return typeof value === 'string' && (LOCATIONS as string[]).includes(value);
}

export function isAgentEventType(value: unknown): value is AgentEventType {
  return typeof value === 'string' && (EVENT_TYPES as string[]).includes(value);
}

export function normalizeAppearance(raw: unknown): CharacterAppearance {
  const record = asRecord(raw);
  if (!record) return {};
  const appearance: CharacterAppearance = {};
  if (typeof record.palette === 'string' && /^[a-z0-9-]{1,24}$/i.test(record.palette)) {
    appearance.palette = record.palette.toLowerCase();
  }
  for (const key of ['hairColor', 'outfitColor', 'skinColor'] as const) {
    const value = record[key];
    if (typeof value === 'string' && SAFE_COLOR.test(value)) {
      appearance[key] = value.toLowerCase();
    }
  }
  if (isAccessory(record.accessory)) appearance.accessory = record.accessory;
  return appearance;
}

export function normalizeProject(raw: unknown): ProjectRecord | undefined {
  const record = asRecord(raw);
  if (!record) return undefined;
  const id = text(record.id, 80);
  const name = text(record.name, 120);
  if (!id || !name) return undefined;
  return { id, name, url: safeUrl(typeof record.url === 'string' ? record.url : undefined) };
}

export function normalizeExecution(raw: unknown): ExecutionRecord | undefined {
  const record = asRecord(raw);
  if (!record) return undefined;
  const id = text(record.id, 120);
  if (!id) return undefined;
  const progress = number(record.progress);
  const execution: ExecutionRecord = { id };
  const task = text(record.task, 200);
  if (task) execution.task = task;
  const projectId = text(record.projectId, 80);
  if (projectId) execution.projectId = projectId;
  const startedAt = isoOrUndefined(record.startedAt);
  if (startedAt) execution.startedAt = startedAt;
  const completedAt = isoOrUndefined(record.completedAt);
  if (completedAt) execution.completedAt = completedAt;
  if (progress != null) execution.progress = Math.min(1, Math.max(0, progress));
  const error = text(record.error, 500);
  if (error) execution.error = error;
  const logsUrl = safeUrl(typeof record.logsUrl === 'string' ? record.logsUrl : undefined);
  if (logsUrl) execution.logsUrl = logsUrl;
  return execution;
}

export function normalizeActivity(raw: unknown): ActivityRecord | undefined {
  const record = asRecord(raw);
  if (!record) return undefined;
  const at = isoOrUndefined(record.at);
  const summary = text(record.summary, 240);
  if (!at || !summary) return undefined;
  const id = text(record.id, 120) || `${at}:${summary}`;
  const type = isAgentEventType(record.type) ? record.type : 'agent.snapshot';
  return { id, at, type, summary };
}

export function normalizeAgent(raw: unknown): AgentRecord | undefined {
  const record = asRecord(raw);
  if (!record) return undefined;
  const id = text(record.id, 80);
  if (!id) return undefined;
  const name = text(record.name, 80) || `Agent ${id}`;
  const provider = text(record.provider, 40) || 'unknown';
  const profileId = text(record.profileId, 80);
  const status = isAgentStatus(record.status) ? record.status : 'idle';
  const location = isAgentLocation(record.location)
    ? record.location
    : status === 'working' || status === 'paused'
      ? 'office'
      : 'apartment';
  const recentActivity = Array.isArray(record.recentActivity)
    ? record.recentActivity
        .map(normalizeActivity)
        .filter((entry): entry is ActivityRecord => Boolean(entry))
        .slice(0, 8)
    : [];
  const agent: AgentRecord = {
    id,
    name,
    provider,
    profileId,
    appearance: normalizeAppearance(record.appearance),
    status,
    location,
    recentActivity,
  };
  const project = normalizeProject(record.project);
  if (project) agent.project = project;
  const currentExecution = normalizeExecution(record.currentExecution);
  if (currentExecution) agent.currentExecution = currentExecution;
  const lastCompletedExecution = normalizeExecution(record.lastCompletedExecution);
  if (lastCompletedExecution) agent.lastCompletedExecution = lastCompletedExecution;
  const registeredAt = isoOrUndefined(record.registeredAt);
  if (registeredAt) agent.registeredAt = registeredAt;
  const updatedAt = isoOrUndefined(record.updatedAt);
  if (updatedAt) agent.updatedAt = updatedAt;
  const conversationUrl = safeUrl(
    typeof record.conversationUrl === 'string' ? record.conversationUrl : undefined,
  );
  if (conversationUrl) agent.conversationUrl = conversationUrl;
  const profileUrl = safeUrl(
    typeof record.profileUrl === 'string' ? record.profileUrl : undefined,
  );
  if (profileUrl) agent.profileUrl = profileUrl;
  return agent;
}

export function normalizeEvent(raw: unknown): AgentEvent | undefined {
  const record = asRecord(raw);
  if (!record || !isAgentEventType(record.type)) return undefined;
  const payload = asRecord(record.payload) ?? {};
  const agent = normalizeAgent(record.agent ?? payload.agent);
  const agentId =
    text(record.agentId, 80) ||
    text(payload.agentId, 80) ||
    text(record.agent_id, 80) ||
    agent?.id ||
    '';
  if (!agentId && !agent) return undefined;
  const occurredAt =
    isoOrUndefined(record.occurredAt) ??
    isoOrUndefined(record.occurred_at) ??
    isoOrUndefined(record.at) ??
    new Date().toISOString();
  const id =
    text(record.id, 160) ||
    text(record.eventId, 160) ||
    `${record.type}:${agentId || 'global'}:${occurredAt}`;
  const event: AgentEvent = {
    id,
    type: record.type,
    occurredAt,
  };
  const sequence = number(record.sequence ?? payload.sequence);
  if (sequence != null && Number.isInteger(sequence)) event.sequence = sequence;
  if (agentId) event.agentId = agentId;
  if (agent) event.agent = agent;
  const execution = normalizeExecution(record.execution ?? payload.execution);
  if (execution) event.execution = execution;
  const status = record.status ?? payload.status;
  if (isAgentStatus(status)) event.status = status;
  const message = text(record.message ?? payload.message, 240);
  if (message) event.message = message;
  const project = normalizeProject(record.project ?? payload.project);
  if (project) event.project = project;
  return event;
}

export function normalizeSnapshot(raw: unknown): AgentSnapshot | undefined {
  const root = asRecord(raw);
  if (!root) return undefined;
  const data = asRecord(root.data) ?? root;
  const agentsRaw = data.agents;
  if (!Array.isArray(agentsRaw)) return undefined;
  const byId = new Map<string, AgentRecord>();
  for (const entry of agentsRaw) {
    const agent = normalizeAgent(entry);
    if (agent && !byId.has(agent.id)) byId.set(agent.id, agent);
  }
  const projects: ProjectRecord[] = [];
  if (Array.isArray(data.projects)) {
    for (const entry of data.projects) {
      const project = normalizeProject(entry);
      if (project && !projects.some((existing) => existing.id === project.id)) {
        projects.push(project);
      }
    }
  }
  return {
    version: number(data.version) ?? 1,
    generatedAt:
      isoOrUndefined(data.generatedAt) ?? isoOrUndefined(data.generated_at) ?? new Date().toISOString(),
    projects,
    agents: [...byId.values()],
  };
}

export interface SseMessage {
  id?: string;
  event?: string;
  data: string;
  retry?: number;
}

/**
 * A spec-faithful enough SSE block parser for fetch-based streaming.
 *
 * `EventSource` cannot attach an Authorization header, so live transport uses
 * `fetch` and feeds decoded chunks through this parser. It tolerates chunks
 * split anywhere, comments, multi-line `data:` fields and CRLF.
 */
export class SseParser {
  private buffer = '';
  private dataLines: string[] = [];
  private eventName: string | undefined;
  private eventId: string | undefined;
  private retry: number | undefined;

  push(chunk: string): SseMessage[] {
    this.buffer += chunk;
    // Normalise complete CRLF pairs, and lone CRs that are not the last
    // character. A trailing CR is held back: the next chunk may start with LF,
    // and converting it to a newline now would create a false blank line.
    this.buffer = this.buffer.replace(/\r\n/g, '\n').replace(/\r(?!$)/g, '\n');
    const messages: SseMessage[] = [];
    let boundary = this.buffer.indexOf('\n\n');
    while (boundary >= 0) {
      const block = this.buffer.slice(0, boundary);
      this.buffer = this.buffer.slice(boundary + 2);
      const message = this.consumeBlock(block);
      if (message) messages.push(message);
      boundary = this.buffer.indexOf('\n\n');
    }
    return messages;
  }

  /** Flush a final block when the server closes without a blank line. */
  flush(): SseMessage[] {
    this.buffer = this.buffer.replace(/\r/g, '\n');
    if (!this.buffer.trim()) {
      this.buffer = '';
      return [];
    }
    const message = this.consumeBlock(this.buffer);
    this.buffer = '';
    return message ? [message] : [];
  }

  private consumeBlock(block: string): SseMessage | undefined {
    this.dataLines = [];
    this.eventName = undefined;
    this.eventId = undefined;
    for (const line of block.split('\n')) {
      if (!line || line.startsWith(':')) continue;
      const colon = line.indexOf(':');
      const field = colon === -1 ? line : line.slice(0, colon);
      let value = colon === -1 ? '' : line.slice(colon + 1);
      if (value.startsWith(' ')) value = value.slice(1);
      if (field === 'data') this.dataLines.push(value);
      else if (field === 'event') this.eventName = value;
      else if (field === 'id') this.eventId = value;
      else if (field === 'retry') {
        const retry = Number(value);
        if (Number.isFinite(retry) && retry >= 0) this.retry = retry;
      }
    }
    if (this.dataLines.length === 0) return undefined;
    return {
      data: this.dataLines.join('\n'),
      ...(this.eventName ? { event: this.eventName } : {}),
      ...(this.eventId ? { id: this.eventId } : {}),
      ...(this.retry != null ? { retry: this.retry } : {}),
    };
  }
}

export function eventFromMessage(data: string): AgentEvent | undefined {
  try {
    return normalizeEvent(JSON.parse(data));
  } catch {
    return undefined;
  }
}