/**
 * The one hook the UI talks to.
 *
 * It owns transport lifecycle, snapshot reconciliation, local persistence and
 * the visual timer engine. Components never reach into storage or the network
 * themselves, which keeps the world testable and the page integration tiny.
 */

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type {
  AgentRecord,
  AgentWorldSettings,
  AgentWorldState,
  AssignmentMap,
  BuildingLayout,
} from './types';
import {
  agentWorldReducer,
  initialAgentWorldState,
  orderedAgents,
} from './reducer';
import { assignAll } from './assignments';
import { buildLayouts, normalizeSettings } from './layout';
import {
  clearAssignments,
  clearWorldSnapshot,
  hasStoredSettings,
  loadAssignments,
  loadSettings,
  loadWorldSnapshot,
  saveAssignments,
  saveSettings,
  saveWorldSnapshot,
} from './storage';
import type { AgentTransportConfig } from './transport';
import { createTransport, resolveTransportConfig } from './transport';
import { fetchAgentSnapshot } from './services';
import { useAgentAnimation, useReducedMotion } from './useAgentAnimation';

function createInitialState(): AgentWorldState {
  const base = initialAgentWorldState();
  const world = loadWorldSnapshot();
  if (!world) return base;
  return agentWorldReducer(base, { type: 'hydrate', world });
}

export interface AgentWorldApi {
  state: AgentWorldState;
  agents: AgentRecord[];
  layouts: { apartment: BuildingLayout; office: BuildingLayout };
  assignments: AssignmentMap;
  settings: AgentWorldSettings;
  liveConfig: AgentTransportConfig;
  liveConfigured: boolean;
  reducedMotion: boolean;
  lastError?: string;
  updateSettings: (patch: Partial<AgentWorldSettings>) => void;
  resetAssignments: () => void;
  clearSavedSnapshot: () => void;
}

export interface AgentWorldOptions {
  /**
   * The hub is a public showcase: when no live source is configured and the
   * visitor has never chosen a setting, start in clearly labelled Preview so
   * the section is not empty on first visit.
   */
  initialPreviewWhenOffline?: boolean;
}

export function useAgentWorld(
  env: Record<string, string | undefined> = import.meta.env,
  options: AgentWorldOptions = {},
): AgentWorldApi {
  const [state, dispatch] = useReducer(agentWorldReducer, undefined, createInitialState);
  const [savedAssignments, setSavedAssignments] = useState<AssignmentMap>(() => loadAssignments());
  const [lastError, setLastError] = useState<string | undefined>();
  const reducedMotion = useReducedMotion();

  const eventsUrl = env.VITE_NEVATAL_AGENT_EVENTS_URL;
  const stateUrl = env.VITE_NEVATAL_AGENT_STATE_URL;
  const declaredTransport = env.VITE_NEVATAL_AGENT_TRANSPORT;
  const liveConfig = useMemo(
    () =>
      resolveTransportConfig(
        {
          VITE_NEVATAL_AGENT_EVENTS_URL: eventsUrl,
          VITE_NEVATAL_AGENT_STATE_URL: stateUrl,
          VITE_NEVATAL_AGENT_TRANSPORT: declaredTransport,
        },
        false,
      ),
    [eventsUrl, stateUrl, declaredTransport],
  );
  const [settings, setSettings] = useState<AgentWorldSettings>(() => {
    const stored = loadSettings();
    if (
      options.initialPreviewWhenOffline &&
      !hasStoredSettings() &&
      liveConfig.kind === 'none'
    ) {
      return { ...stored, preview: true };
    }
    return stored;
  });
  const previousPreview = useRef(settings.preview);
  const persistRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const layouts = useMemo(
    () => buildLayouts(state.order.length, settings),
    [state.order.length, settings],
  );

  const assignmentsResult = useMemo(
    () => assignAll(state.order, savedAssignments, layouts.apartment, layouts.office),
    [state.order, savedAssignments, layouts],
  );
  const assignments = assignmentsResult.assignments;

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!assignmentsResult.changed) return;
    saveAssignments(assignments);
    setSavedAssignments(assignments);
  }, [assignments, assignmentsResult.changed]);

  useAgentAnimation(state.visual, dispatch, reducedMotion);

  useEffect(() => {
    const modeChanged = previousPreview.current !== settings.preview;
    previousPreview.current = settings.preview;
    setLastError(undefined);
    if (settings.preview) {
      if (modeChanged) dispatch({ type: 'reset' });
      dispatch({ type: 'source', source: 'preview' });
    } else if (liveConfig.kind === 'none') {
      if (modeChanged) dispatch({ type: 'reset' });
      dispatch({ type: 'source', source: 'none' });
      dispatch({ type: 'connection', status: 'idle' });
      // A deployment can expose only the snapshot endpoint. Fetch it once so
      // the world starts from authoritative state; live updates require an
      // events URL.
      if (!liveConfig.stateUrl) return;
      let disposed = false;
      fetchAgentSnapshot(liveConfig.stateUrl)
        .then((snapshot) => {
          if (!disposed && snapshot) {
            dispatch({ type: 'snapshot', snapshot, source: 'none' });
            setLastError(undefined);
          }
        })
        .catch((error: unknown) => {
          if (!disposed) {
            setLastError(
              error instanceof Error ? error.message : 'Could not load the agent snapshot.',
            );
          }
        });
      return () => {
        disposed = true;
      };
    } else {
      if (modeChanged) dispatch({ type: 'reset' });
      dispatch({ type: 'source', source: 'live' });
    }

    const config: AgentTransportConfig = settings.preview
      ? { kind: 'demo' }
      : liveConfig;
    const transport = createTransport(config);
    if (!transport) {
      dispatch({ type: 'connection', status: 'offline' });
      return;
    }

    let request = 0;
    let disposed = false;

    const reconcile = () => {
      if (config.kind === 'demo' || !config.stateUrl) return;
      const current = ++request;
      fetchAgentSnapshot(config.stateUrl)
        .then((snapshot) => {
          if (disposed || current !== request) return;
          if (snapshot) {
            dispatch({ type: 'snapshot', snapshot, source: 'live' });
            setLastError(undefined);
          }
        })
        .catch((error: unknown) => {
          if (disposed || current !== request) return;
          setLastError(
            error instanceof Error ? error.message : 'Could not reconcile agent state.',
          );
        });
    };

    transport.connect({
      onStatus: (status) => dispatch({ type: 'connection', status }),
      onEvent: (event) => {
        dispatch({ type: 'event', event });
      },
      onSnapshot: (snapshot) =>
        dispatch({
          type: 'snapshot',
          snapshot,
          source: settings.preview ? 'preview' : 'live',
        }),
      onOpen: reconcile,
    });

    return () => {
      disposed = true;
      request += 1;
      transport.disconnect();
    };
  }, [settings.preview, liveConfig]);

  // Persist a compact world view after things settle, never preview data.
  useEffect(() => {
    if (state.source === 'preview') return;
    const world = {
      version: 1 as const,
      savedAt: new Date().toISOString(),
      agents: state.order
        .map((agentId) => state.agents[agentId])
        .filter((agent): agent is AgentRecord => Boolean(agent)),
      order: state.order,
      projects: Object.values(state.projects),
      activity: state.activity,
      lastEventAt: state.lastEventAt,
    };
    if (persistRef.current) clearTimeout(persistRef.current);
    persistRef.current = setTimeout(() => {
      saveWorldSnapshot(world);
    }, 400);
    return () => {
      if (persistRef.current) clearTimeout(persistRef.current);
    };
  }, [state.agents, state.order, state.projects, state.activity, state.lastEventAt, state.source]);

  const updateSettings = useCallback((patch: Partial<AgentWorldSettings>) => {
    setSettings((previous) => normalizeSettings({ ...previous, ...patch }));
  }, []);

  const resetAssignments = useCallback(() => {
    clearAssignments();
    setSavedAssignments({ apartments: {}, desks: {} });
  }, []);

  const clearSavedSnapshot = useCallback(() => {
    clearWorldSnapshot();
  }, []);

  const agents = useMemo(() => orderedAgents(state), [state]);

  return {
    state,
    agents,
    layouts,
    assignments,
    settings,
    liveConfig,
    liveConfigured: liveConfig.kind !== 'none',
    reducedMotion,
    lastError,
    updateSettings,
    resetAssignments,
    clearSavedSnapshot,
  };
}