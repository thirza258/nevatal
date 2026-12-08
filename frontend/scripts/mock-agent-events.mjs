#!/usr/bin/env node
/**
 * Local development server for the Agent World contract.
 *
 *   node frontend/scripts/mock-agent-events.mjs
 *
 * Serves:
 *   GET /agent-state   the snapshot JSON
 *   GET /agent-events  text/event-stream with a repeating lifecycle script
 *
 * This is a development aid with fixed sample data. It is not imported by the
 * app and contributes nothing to the production bundle.
 */

import { createServer } from 'node:http';

const PORT = Number(process.env.AGENT_MOCK_PORT ?? 8787);
const HOST = process.env.AGENT_MOCK_HOST ?? '127.0.0.1';
const now = () => new Date().toISOString();

const projects = [
  { id: 'project-cloud', name: 'Nevatal Cloud', url: 'https://cloud.nevatal.id' },
  { id: 'project-rag', name: 'RAG Reader' },
  { id: 'project-hub', name: 'Nevatal Hub', url: 'https://nevatal.id' },
];

const agents = [
  {
    id: 'agent-maya',
    name: 'Maya',
    provider: 'claude',
    profileId: 'profile-maya',
    appearance: { palette: 'ember', accessory: 'headphones' },
    project: projects[0],
    status: 'working',
    location: 'office',
    currentExecution: {
      id: 'exec-maya',
      task: 'Ship the billing bridge',
      projectId: 'project-cloud',
      progress: 0.3,
      startedAt: now(),
    },
    recentActivity: [],
  },
  {
    id: 'agent-noor',
    name: 'Noor',
    provider: 'claude',
    profileId: 'profile-noor',
    appearance: { palette: 'dusk', accessory: 'glasses' },
    project: projects[2],
    status: 'working',
    location: 'office',
    currentExecution: {
      id: 'exec-noor',
      task: 'Redesign the project cards',
      projectId: 'project-hub',
      progress: 0.6,
      startedAt: now(),
    },
    recentActivity: [],
  },
  {
    id: 'agent-priya',
    name: 'Priya',
    provider: 'gemini',
    profileId: 'profile-priya',
    appearance: { palette: 'moss' },
    project: { id: 'project-jp', name: 'Gemini Japanese' },
    status: 'idle',
    location: 'apartment',
    recentActivity: [],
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
      id: 'exec-tomas',
      task: 'Rebuild the wallpaper pipeline',
      completedAt: now(),
      error: 'Renderer exited with code 1',
    },
    recentActivity: [],
  },
];

const snapshot = {
  version: 1,
  generatedAt: now(),
  projects,
  agents,
};

const byId = Object.fromEntries(agents.map((agent) => [agent.id, agent]));
let eventId = 0;
const sequences = {};

const nextEvent = (type, agentId, extra = {}) => {
  eventId += 1;
  sequences[agentId] = (sequences[agentId] ?? 0) + 1;
  return {
    id: `mock-evt-${eventId}`,
    type,
    occurredAt: now(),
    sequence: sequences[agentId],
    agentId,
    ...extra,
  };
};

const script = [
  () => {
    byId['agent-maya'].currentExecution.progress = 0.55;
    return nextEvent('agent.execution.progress', 'agent-maya', {
      execution: {
        id: 'exec-maya',
        task: 'Ship the billing bridge',
        progress: 0.55,
      },
    });
  },
  () => {
    byId['agent-noor'].status = 'completed';
    byId['agent-noor'].location = 'apartment';
    byId['agent-noor'].lastCompletedExecution = {
      ...byId['agent-noor'].currentExecution,
      completedAt: now(),
      progress: 1,
    };
    byId['agent-noor'].currentExecution = undefined;
    return nextEvent('agent.execution.completed', 'agent-noor', {
      execution: {
        id: 'exec-noor',
        task: 'Redesign the project cards',
        completedAt: now(),
      },
    });
  },
  () => nextEvent('agent.idle', 'agent-noor'),
  () => {
    byId['agent-priya'].status = 'working';
    byId['agent-priya'].location = 'office';
    byId['agent-priya'].currentExecution = {
      id: 'exec-priya',
      task: 'Translate the onboarding guide',
      startedAt: now(),
      progress: 0.05,
    };
    return nextEvent('agent.execution.started', 'agent-priya', {
      execution: byId['agent-priya'].currentExecution,
    });
  },
  () => {
    byId['agent-priya'].currentExecution.progress = 0.5;
    return nextEvent('agent.execution.progress', 'agent-priya', {
      execution: {
        id: 'exec-priya',
        task: 'Translate the onboarding guide',
        progress: 0.5,
      },
    });
  },
  () => {
    byId['agent-tomas'].status = 'working';
    byId['agent-tomas'].location = 'office';
    byId['agent-tomas'].currentExecution = {
      id: 'exec-tomas-2',
      task: 'Retry the wallpaper pipeline',
      startedAt: now(),
      progress: 0.1,
    };
    return nextEvent('agent.execution.started', 'agent-tomas', {
      execution: byId['agent-tomas'].currentExecution,
    });
  },
  () => {
    byId['agent-tomas'].status = 'failed';
    byId['agent-tomas'].location = 'apartment';
    byId['agent-tomas'].lastCompletedExecution = {
      id: 'exec-tomas-2',
      task: 'Retry the wallpaper pipeline',
      completedAt: now(),
      error: 'FFmpeg reported a missing codec',
    };
    byId['agent-tomas'].currentExecution = undefined;
    return nextEvent('agent.execution.failed', 'agent-tomas', {
      execution: {
        id: 'exec-tomas-2',
        task: 'Retry the wallpaper pipeline',
        completedAt: now(),
        error: 'FFmpeg reported a missing codec',
      },
    });
  },
  () => {
    byId['agent-maya'].status = 'completed';
    byId['agent-maya'].location = 'apartment';
    byId['agent-maya'].lastCompletedExecution = {
      ...byId['agent-maya'].currentExecution,
      completedAt: now(),
      progress: 1,
    };
    byId['agent-maya'].currentExecution = undefined;
    return nextEvent('agent.execution.completed', 'agent-maya', {
      execution: {
        id: 'exec-maya',
        task: 'Ship the billing bridge',
        completedAt: now(),
      },
    });
  },
  () => nextEvent('agent.idle', 'agent-maya'),
];

const clients = new Set();
let step = 0;

function broadcast(event) {
  const frame = `id: ${event.id}\ndata: ${JSON.stringify(event)}\n\n`;
  for (const client of clients) client.write(frame);
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Cache-Control, Last-Event-ID, Content-Type',
  };
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
  if (request.method === 'OPTIONS') {
    response.writeHead(204, corsHeaders());
    response.end();
    return;
  }
  if (url.pathname === '/agent-state') {
    response.writeHead(200, {
      ...corsHeaders(),
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    response.end(JSON.stringify(snapshot));
    return;
  }
  if (url.pathname === '/agent-events') {
    response.writeHead(200, {
      ...corsHeaders(),
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });
    response.write('retry: 2000\n\n');
    response.write(`event: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`);
    clients.add(response);
    request.on('close', () => clients.delete(response));
    return;
  }
  response.writeHead(404, { ...corsHeaders(), 'Content-Type': 'text/plain' });
  response.end('Not found. Try /agent-state or /agent-events.');
});

setInterval(() => {
  if (clients.size === 0) return;
  const event = script[step % script.length]();
  step += 1;
  broadcast(event);
  console.log(`event ${event.type} ${event.agentId}`);
}, 5_000).unref();

setInterval(() => {
  for (const client of clients) client.write(': keep-alive\n\n');
}, 15_000).unref();

server.listen(PORT, HOST, () => {
  console.log(`Agent world mock listening on http://${HOST}:${PORT}`);
  console.log(`  snapshot: http://${HOST}:${PORT}/agent-state`);
  console.log(`  events:   http://${HOST}:${PORT}/agent-events`);
});