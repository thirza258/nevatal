import { describe, expect, it } from 'vitest';
import {
  SseParser,
  eventFromMessage,
  normalizeAgent,
  normalizeEvent,
  normalizeSnapshot,
} from './events';

const iso = '2026-12-08T10:00:00.000Z';

const agentPayload = (over: Record<string, unknown> = {}) => ({
  id: 'agent-1',
  name: 'Maya',
  provider: 'claude',
  profileId: 'profile-1',
  status: 'working',
  location: 'office',
  appearance: { palette: 'ember', hairColor: '#112233', accessory: 'glasses' },
  project: { id: 'p1', name: 'Nevatal', url: 'https://nevatal.id' },
  currentExecution: { id: 'exec-1', task: 'Ship it', progress: 0.4, startedAt: iso },
  conversationUrl: 'https://chat.example/agent-1',
  profileUrl: 'javascript:alert(1)',
  apiKey: 'SECRET-KEY',
  token: 'SECRET-TOKEN',
  headers: { authorization: 'Bearer SECRET-TOKEN' },
  ...over,
});

describe('agent ingest', () => {
  it('whitelists fields and never lets a credential into state', () => {
    const agent = normalizeAgent(agentPayload());
    expect(agent).toBeDefined();
    expect(agent).not.toHaveProperty('apiKey');
    expect(agent).not.toHaveProperty('token');
    expect(agent).not.toHaveProperty('headers');
    expect(JSON.stringify(agent)).not.toContain('SECRET');
  });

  it('drops unsafe links but keeps http(s) ones', () => {
    const agent = normalizeAgent(agentPayload())!;
    expect(agent.profileUrl).toBeUndefined();
    expect(agent.conversationUrl).toBe('https://chat.example/agent-1');
    expect(agent.project?.url).toBe('https://nevatal.id/');
  });

  it('validates appearance overrides', () => {
    const agent = normalizeAgent(
      agentPayload({
        appearance: {
          palette: 'Not A Palette!',
          hairColor: 'red',
          outfitColor: '#AABBCC',
          skinColor: 'url(javascript:alert(1))',
          accessory: 'cape',
        },
      }),
    )!;
    expect(agent.appearance.palette).toBeUndefined();
    expect(agent.appearance.hairColor).toBeUndefined();
    expect(agent.appearance.outfitColor).toBe('#aabbcc');
    expect(agent.appearance.skinColor).toBeUndefined();
    expect(agent.appearance.accessory).toBeUndefined();
  });

  it('clamps progress and bounds text', () => {
    const agent = normalizeAgent(
      agentPayload({
        name: 'x'.repeat(500),
        currentExecution: { id: 'exec-1', task: 't'.repeat(500), progress: 4 },
      }),
    )!;
    expect(agent.name).toHaveLength(80);
    expect(agent.currentExecution?.task).toHaveLength(200);
    expect(agent.currentExecution?.progress).toBe(1);
  });

  it('fills a placeholder name and profile for the incomplete record', () => {
    const agent = normalizeAgent({ id: 'only-id' })!;
    expect(agent.name).toBe('Agent only-id');
    expect(agent.provider).toBe('unknown');
    expect(agent.status).toBe('idle');
    expect(agent.location).toBe('apartment');
  });
});

describe('event ingest', () => {
  it('normalises a flat event', () => {
    const event = normalizeEvent({
      id: 'evt-1',
      type: 'agent.execution.started',
      occurredAt: iso,
      agentId: 'agent-1',
      sequence: 7,
      execution: { id: 'exec-1', task: 'Build', progress: 0.1 },
      project: { id: 'p1', name: 'Nevatal' },
      apiKey: 'SECRET',
    });
    expect(event).toMatchObject({
      id: 'evt-1',
      type: 'agent.execution.started',
      agentId: 'agent-1',
      sequence: 7,
    });
    expect(JSON.stringify(event)).not.toContain('SECRET');
  });

  it('normalises the nested payload form', () => {
    const event = normalizeEvent({
      type: 'agent.registered',
      occurred_at: iso,
      payload: {
        agentId: 'agent-1',
        agent: agentPayload(),
      },
    });
    expect(event?.agentId).toBe('agent-1');
    expect(event?.agent?.name).toBe('Maya');
    expect(event?.id).toContain('agent.registered');
  });

  it('rejects unknown event types and events with no agent', () => {
    expect(normalizeEvent({ type: 'agent.exploded', agentId: 'a' })).toBeUndefined();
    expect(normalizeEvent({ type: 'agent.idle' })).toBeUndefined();
  });

  it('parses an SSE message into an event', () => {
    const event = eventFromMessage(
      JSON.stringify({ id: 'e1', type: 'agent.idle', occurredAt: iso, agentId: 'agent-1' }),
    );
    expect(event?.type).toBe('agent.idle');
  });

  it('ignores malformed JSON', () => {
    expect(eventFromMessage('{not json')).toBeUndefined();
  });
});

describe('snapshot ingest', () => {
  it('accepts the API envelope and de-duplicates ids', () => {
    const snapshot = normalizeSnapshot({
      data: {
        version: 1,
        generatedAt: iso,
        projects: [{ id: 'p1', name: 'Nevatal' }],
        agents: [agentPayload(), agentPayload({ name: 'Second' })],
      },
    });
    expect(snapshot?.agents).toHaveLength(1);
    expect(snapshot?.agents[0].name).toBe('Maya');
    expect(snapshot?.projects).toHaveLength(1);
  });

  it('rejects a payload with no agents array', () => {
    expect(normalizeSnapshot({ data: {} })).toBeUndefined();
    expect(normalizeSnapshot(null)).toBeUndefined();
  });

  it('keeps an empty snapshot snapshot-shaped', () => {
    const snapshot = normalizeSnapshot({ agents: [] });
    expect(snapshot?.agents).toEqual([]);
  });
});

describe('SSE parser', () => {
  it('parses a complete block', () => {
    const parser = new SseParser();
    const messages = parser.push('event: snapshot\nid: 7\ndata: {"a":1}\n\n');
    expect(messages).toEqual([{ event: 'snapshot', id: '7', data: '{"a":1}' }]);
  });

  it('buffers chunks split anywhere', () => {
    const parser = new SseParser();
    expect(parser.push('data: {"text":"hel')).toEqual([]);
    expect(parser.push('lo"}\n')).toEqual([]);
    expect(parser.push('\n')).toEqual([{ data: '{"text":"hello"}' }]);
  });

  it('joins multi-line data and ignores comments', () => {
    const parser = new SseParser();
    const messages = parser.push(': keep-alive\ndata: line one\ndata: line two\r\n\r\n');
    expect(messages).toEqual([{ data: 'line one\nline two' }]);
  });

  it('handles a CRLF pair split across two chunks', () => {
    const parser = new SseParser();
    expect(parser.push('data: split\r')).toEqual([]);
    expect(parser.push('\n\r\n')).toEqual([{ data: 'split' }]);
  });

  it('flushes a final block without a blank line', () => {
    const parser = new SseParser();
    parser.push('data: last');
    expect(parser.flush()).toEqual([{ data: 'last' }]);
  });

  it('reports a retry hint', () => {
    const parser = new SseParser();
    expect(parser.push('retry: 2500\ndata: x\n\n')).toEqual([{ data: 'x', retry: 2500 }]);
  });
});