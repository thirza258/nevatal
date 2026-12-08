/**
 * Real-time transport.
 *
 * `sse` uses fetch + a streaming reader (not EventSource) so a deployment can
 * attach headers and same-origin cookies without ever putting a credential in
 * a URL or in React state. `ws` uses the browser's cookie jar. Both reconnect
 * with exponential backoff and ask the hook to reconcile a snapshot on every
 * successful (re)connection.
 */

import type { AgentEvent, AgentSnapshot, ConnectionStatus } from './types';
import { SseParser, eventFromMessage, normalizeSnapshot } from './events';
import { createDemoTransport } from './demo';

export type TransportKind = 'sse' | 'ws' | 'demo' | 'none';

export interface AgentTransportHandlers {
  onStatus: (status: ConnectionStatus) => void;
  onEvent: (event: AgentEvent) => void;
  onSnapshot?: (snapshot: AgentSnapshot) => void;
  /** Fired after a successful connection, including reconnections. */
  onOpen?: () => void;
}

export interface AgentTransport {
  connect: (handlers: AgentTransportHandlers) => void;
  disconnect: () => void;
}

export interface AgentTransportConfig {
  kind: TransportKind;
  eventsUrl?: string;
  stateUrl?: string;
}

const MAX_BACKOFF_ATTEMPTS = 6;

function backoffDelay(attempt: number): number {
  const base = Math.min(30_000, 1_000 * 2 ** Math.min(attempt, 5));
  return base + Math.round(Math.random() * 500);
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function normaliseSocketUrl(value: string): string {
  if (typeof window === 'undefined') return value;
  const url = new URL(value, window.location.origin);
  if (url.protocol === 'http:') url.protocol = 'ws:';
  if (url.protocol === 'https:') url.protocol = 'wss:';
  return url.toString();
}

function snapshotFromPayload(payload: unknown, eventName?: string): AgentSnapshot | undefined {
  if (eventName && eventName !== 'snapshot') return undefined;
  const snapshot = normalizeSnapshot(payload);
  if (!snapshot) return undefined;
  const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
  if (!eventName && typeof record.type === 'string') return undefined;
  return snapshot;
}

class SseTransport implements AgentTransport {
  private handlers?: AgentTransportHandlers;
  private controller?: AbortController;
  private stopped = false;
  private attempt = 0;
  private lastEventId = '';
  private readonly url: string;
  private readonly headers: Record<string, string>;

  constructor(url: string, headers: Record<string, string> = {}) {
    this.url = url;
    this.headers = headers;
  }

  connect(handlers: AgentTransportHandlers): void {
    this.handlers = handlers;
    this.stopped = false;
    this.attempt = 0;
    void this.run();
  }

  disconnect(): void {
    this.stopped = true;
    this.controller?.abort();
    this.controller = undefined;
  }

  private consume(message: string, eventName?: string, id?: string): void {
    let payload: unknown;
    try {
      payload = JSON.parse(message);
    } catch {
      return;
    }
    const snapshot = snapshotFromPayload(payload, eventName);
    if (snapshot) {
      this.handlers?.onSnapshot?.(snapshot);
      return;
    }
    const event = eventFromMessage(message);
    if (!event) return;
    this.lastEventId = id || event.id || this.lastEventId;
    this.handlers?.onEvent(event);
  }

  private async run(): Promise<void> {
    while (!this.stopped) {
      const handlers = this.handlers;
      if (!handlers) return;
      handlers.onStatus(this.attempt === 0 ? 'connecting' : 'reconnecting');
      this.controller = new AbortController();
      try {
        const response = await fetch(this.url, {
          method: 'GET',
          headers: {
            Accept: 'text/event-stream',
            'Cache-Control': 'no-cache',
            ...(this.lastEventId ? { 'Last-Event-ID': this.lastEventId } : {}),
            ...this.headers,
          },
          credentials: 'same-origin',
          cache: 'no-store',
          signal: this.controller.signal,
        });
        if (!response.ok || !response.body) {
          throw new Error(`Event stream responded ${response.status}`);
        }
        this.attempt = 0;
        handlers.onStatus('live');
        handlers.onOpen?.();
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        const parser = new SseParser();
        let finished = false;
        while (!finished && !this.stopped) {
          const { value, done } = await reader.read();
          finished = done;
          if (!value) continue;
          for (const parsed of parser.push(decoder.decode(value, { stream: true }))) {
            this.consume(parsed.data, parsed.event, parsed.id);
          }
        }
        for (const parsed of parser.flush()) {
          this.consume(parsed.data, parsed.event, parsed.id);
        }
        if (!this.stopped) throw new Error('Event stream ended');
      } catch (error) {
        if (this.stopped || (error instanceof DOMException && error.name === 'AbortError')) {
          return;
        }
        this.attempt += 1;
        handlers.onStatus(this.attempt > MAX_BACKOFF_ATTEMPTS ? 'offline' : 'reconnecting');
      }
      if (this.stopped) return;
      await wait(backoffDelay(this.attempt));
    }
  }
}

class WebSocketTransport implements AgentTransport {
  private handlers?: AgentTransportHandlers;
  private socket?: WebSocket;
  private stopped = false;
  private attempt = 0;
  private retryTimer?: ReturnType<typeof setTimeout>;
  private readonly url: string;

  constructor(url: string) {
    this.url = url;
  }

  connect(handlers: AgentTransportHandlers): void {
    this.handlers = handlers;
    this.stopped = false;
    this.attempt = 0;
    this.open();
  }

  disconnect(): void {
    this.stopped = true;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    this.socket?.close();
    this.socket = undefined;
  }

  private open(): void {
    if (this.stopped) return;
    const handlers = this.handlers;
    if (!handlers) return;
    handlers.onStatus(this.attempt === 0 ? 'connecting' : 'reconnecting');
    try {
      this.socket = new WebSocket(normaliseSocketUrl(this.url));
    } catch {
      this.reconnect();
      return;
    }
    const socket = this.socket;
    socket.onopen = () => {
      if (this.stopped) return;
      this.attempt = 0;
      handlers.onStatus('live');
      handlers.onOpen?.();
    };
    socket.onmessage = (message) => {
      if (typeof message.data !== 'string') return;
      let payload: unknown;
      try {
        payload = JSON.parse(message.data);
      } catch {
        return;
      }
      const snapshot = snapshotFromPayload(payload);
      if (snapshot) {
        handlers.onSnapshot?.(snapshot);
        return;
      }
      const event = eventFromMessage(message.data);
      if (event) handlers.onEvent(event);
    };
    socket.onerror = () => {
      // `close` follows; reconnection is handled there.
    };
    socket.onclose = () => {
      if (this.socket === socket) this.socket = undefined;
      if (this.stopped) return;
      this.reconnect();
    };
  }

  private reconnect(): void {
    if (this.stopped) return;
    this.attempt += 1;
    this.handlers?.onStatus(this.attempt > MAX_BACKOFF_ATTEMPTS ? 'offline' : 'reconnecting');
    this.retryTimer = setTimeout(() => this.open(), backoffDelay(this.attempt));
  }
}

export function resolveTransportConfig(
  env: Record<string, string | undefined> = import.meta.env,
  preview = false,
): AgentTransportConfig {
  const stateUrl = env.VITE_NEVATAL_AGENT_STATE_URL?.trim() || undefined;
  if (preview) return { kind: 'demo', stateUrl };
  const eventsUrl = env.VITE_NEVATAL_AGENT_EVENTS_URL?.trim() || undefined;
  if (!eventsUrl) return { kind: 'none', stateUrl };
  const declared = (env.VITE_NEVATAL_AGENT_TRANSPORT ?? 'auto').toLowerCase();
  if (declared === 'none') return { kind: 'none', stateUrl };
  if (declared === 'ws' || eventsUrl.startsWith('ws://') || eventsUrl.startsWith('wss://')) {
    return { kind: 'ws', eventsUrl, stateUrl };
  }
  return { kind: 'sse', eventsUrl, stateUrl };
}

export function createTransport(config: AgentTransportConfig): AgentTransport | null {
  switch (config.kind) {
    case 'demo':
      return createDemoTransport();
    case 'sse':
      return config.eventsUrl ? new SseTransport(config.eventsUrl) : null;
    case 'ws':
      return config.eventsUrl ? new WebSocketTransport(config.eventsUrl) : null;
    case 'none':
    default:
      return null;
  }
}

export const TRANSPORT_ENV_KEYS = {
  events: 'VITE_NEVATAL_AGENT_EVENTS_URL',
  state: 'VITE_NEVATAL_AGENT_STATE_URL',
  kind: 'VITE_NEVATAL_AGENT_TRANSPORT',
} as const;