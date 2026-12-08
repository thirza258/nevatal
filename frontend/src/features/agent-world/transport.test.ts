import { describe, expect, it } from 'vitest';
import { createTransport, resolveTransportConfig } from './transport';

describe('transport configuration', () => {
  it('has no live transport without a URL', () => {
    expect(resolveTransportConfig({}, false)).toEqual({ kind: 'none', stateUrl: undefined });
  });

  it('defaults an event URL to SSE', () => {
    expect(
      resolveTransportConfig({ VITE_NEVATAL_AGENT_EVENTS_URL: '/api/agent-events/' }, false),
    ).toEqual({ kind: 'sse', eventsUrl: '/api/agent-events/', stateUrl: undefined });
  });

  it('detects a WebSocket URL', () => {
    expect(
      resolveTransportConfig({ VITE_NEVATAL_AGENT_EVENTS_URL: 'wss://agents.example/ws' }, false)
        .kind,
    ).toBe('ws');
  });

  it('honours an explicit transport and an explicit off switch', () => {
    const env = {
      VITE_NEVATAL_AGENT_EVENTS_URL: 'https://agents.example/events',
      VITE_NEVATAL_AGENT_TRANSPORT: 'ws',
    };
    expect(resolveTransportConfig(env, false).kind).toBe('ws');
    expect(
      resolveTransportConfig({ ...env, VITE_NEVATAL_AGENT_TRANSPORT: 'none' }, false).kind,
    ).toBe('none');
  });

  it('passes the snapshot URL through without a live stream', () => {
    expect(
      resolveTransportConfig({ VITE_NEVATAL_AGENT_STATE_URL: '/api/agents/' }, false),
    ).toEqual({ kind: 'none', stateUrl: '/api/agents/' });
  });

  it('forces preview data when preview is on', () => {
    expect(
      resolveTransportConfig(
        { VITE_NEVATAL_AGENT_EVENTS_URL: 'https://agents.example/events' },
        true,
      ).kind,
    ).toBe('demo');
  });
});

describe('transport factory', () => {
  it('creates the demo transport and refuses a missing source', () => {
    expect(createTransport({ kind: 'demo' })).not.toBeNull();
    expect(createTransport({ kind: 'none' })).toBeNull();
    expect(createTransport({ kind: 'sse' })).toBeNull();
  });
});