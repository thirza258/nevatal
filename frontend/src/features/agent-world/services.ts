/**
 * Snapshot and project services.
 *
 * The snapshot request is same-origin and cookie-authenticated; no token is
 * read or rendered here. A runtime that needs a bearer token should provide a
 * same-origin proxy, which also keeps the credential out of the browser URL
 * and out of any React state.
 */

import type { AgentRecord, AgentSnapshot, ProjectRecord } from './types';
import { normalizeSnapshot } from './events';

export class AgentServiceError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'AgentServiceError';
    this.status = status;
  }
}

export interface FetchSnapshotOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

/**
 * Fetch and normalise the authoritative agent list. Returns `undefined` when
 * the runtime answered with something that is not a snapshot.
 */
export async function fetchAgentSnapshot(
  url: string | undefined,
  options: FetchSnapshotOptions = {},
): Promise<AgentSnapshot | undefined> {
  if (!url) return undefined;
  const timeoutMs = options.timeoutMs ?? 8_000;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const external = options.signal;
  const abort = () => controller.abort();
  external?.addEventListener('abort', abort, { once: true });
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new AgentServiceError(`Agent snapshot responded ${response.status}`, response.status);
    }
    const payload: unknown = await response.json();
    return normalizeSnapshot(payload);
  } catch (error) {
    if (error instanceof AgentServiceError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AgentServiceError('The agent snapshot request timed out.');
    }
    throw new AgentServiceError('Could not reach the agent snapshot endpoint.');
  } finally {
    clearTimeout(timeout);
    external?.removeEventListener('abort', abort);
  }
}

export interface ProjectGroup {
  project: ProjectRecord;
  agents: AgentRecord[];
}

/**
 * Group by project without ever merging agent identity: an agent appears in
 * exactly one group, and agents without a project are listed separately.
 */
export function groupAgentsByProject(agents: AgentRecord[]): {
  groups: ProjectGroup[];
  unassigned: AgentRecord[];
} {
  const groups = new Map<string, ProjectGroup>();
  const unassigned: AgentRecord[] = [];
  for (const agent of agents) {
    const project = agent.project;
    if (!project) {
      unassigned.push(agent);
      continue;
    }
    const existing = groups.get(project.id);
    if (existing) existing.agents.push(agent);
    else groups.set(project.id, { project, agents: [agent] });
  }
  return { groups: [...groups.values()], unassigned };
}