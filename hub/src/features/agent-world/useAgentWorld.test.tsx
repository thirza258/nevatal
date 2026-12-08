import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAgentWorld } from './useAgentWorld';
import { STORAGE_KEYS } from './storage';

const iso = '2026-12-08T10:00:00.000Z';

const snapshot = {
  version: 1,
  generatedAt: iso,
  projects: [],
  agents: [
    {
      id: 'hydrated-a',
      name: 'Ada',
      provider: 'claude',
      profileId: 'profile-a',
      appearance: {},
      status: 'working',
      location: 'office',
    },
    {
      id: 'hydrated-b',
      name: 'Bo',
      provider: 'openai',
      profileId: 'profile-b',
      appearance: {},
      status: 'idle',
      location: 'apartment',
    },
  ],
};

const snapshotResponse = () =>
  ({
    ok: true,
    status: 200,
    json: async () => snapshot,
  }) as unknown as Response;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('useAgentWorld', () => {
  it('starts empty and unconnected when nothing is configured', () => {
    const { result } = renderHook(() => useAgentWorld({}));
    expect(result.current.agents).toEqual([]);
    expect(result.current.liveConfigured).toBe(false);
    expect(result.current.state.source).toBe('none');
    expect(result.current.state.connection).toBe('idle');
  });

  it('loads preview agents through the demo transport', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useAgentWorld({}));
    act(() => result.current.updateSettings({ preview: true }));
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current.agents.length).toBeGreaterThan(0);
    expect(result.current.state.source).toBe('preview');
    expect(result.current.settings.preview).toBe(true);
    expect(localStorage.getItem(STORAGE_KEYS.snapshot)).toBeNull();
  });

  it('fetches a snapshot-only deployment, persists it and restores it', async () => {
    const fetchMock = vi.fn().mockResolvedValue(snapshotResponse());
    vi.stubGlobal('fetch', fetchMock);

    const first = renderHook(() =>
      useAgentWorld({ VITE_NEVATAL_AGENT_STATE_URL: '/agent-state' }),
    );
    await waitFor(() => expect(first.result.current.agents).toHaveLength(2));
    expect(first.result.current.agents[0].name).toBe('Ada');
    expect(fetchMock).toHaveBeenCalledWith(
      '/agent-state',
      expect.objectContaining({ credentials: 'same-origin' }),
    );

    await waitFor(
      () => expect(localStorage.getItem(STORAGE_KEYS.snapshot)).toBeTruthy(),
      { timeout: 2_000 },
    );
    first.unmount();

    const second = renderHook(() =>
      useAgentWorld({ VITE_NEVATAL_AGENT_STATE_URL: '/agent-state' }),
    );
    expect(second.result.current.agents.map((agent) => agent.name)).toEqual(['Ada', 'Bo']);
    // Let the second snapshot request settle inside act before cleanup.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  });

  it('reports a snapshot failure without taking the world down', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const { result } = renderHook(() =>
      useAgentWorld({ VITE_NEVATAL_AGENT_STATE_URL: '/agent-state' }),
    );
    await waitFor(() => expect(result.current.lastError).toBeTruthy());
    expect(result.current.agents).toEqual([]);
  });
});