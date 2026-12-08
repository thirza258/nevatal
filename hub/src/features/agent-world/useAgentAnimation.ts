/**
 * Animation timing and motion preference.
 *
 * The status machine never depends on these timers. They only advance the
 * visual journey to the room the authoritative status already implies.
 */

import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import type { AgentClip, VisualState } from './types';
import type { AgentWorldAction } from './reducer';
import { journeyStep } from './presentation';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    }
    // Safari < 14.
    query.addListener(onChange);
    return () => query.removeListener(onChange);
  }, []);

  return reduced;
}

/**
 * A one-second clock for "running for 2m 14s" labels. Only ticks while the
 * details panel is open, so the section is not re-rendering every second for
 * every agent.
 */
export function useNow(active: boolean, intervalMs = 1_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [active, intervalMs]);
  return now;
}

interface Scheduled {
  phase: string;
  timer: ReturnType<typeof setTimeout>;
}

/** Schedule the next visual phase for every agent currently walking. */
export function useAgentAnimation(
  visual: Record<string, VisualState>,
  dispatch: Dispatch<AgentWorldAction>,
  reducedMotion: boolean,
): void {
  const scheduled = useRef(new Map<string, Scheduled>());

  useEffect(() => {
    const map = scheduled.current;
    for (const [agentId, state] of Object.entries(visual)) {
      if (!state.journey) continue;
      const step = journeyStep(state.journey, state.phase);
      if (!step || step.duration <= 0) continue;
      const existing = map.get(agentId);
      if (existing && existing.phase === state.phase) continue;
      if (existing) clearTimeout(existing.timer);
      const delay = reducedMotion ? 0 : step.duration;
      const timer = setTimeout(() => {
        map.delete(agentId);
        dispatch({ type: 'journey.advance', agentId, from: state.phase });
      }, delay);
      map.set(agentId, { phase: state.phase, timer });
    }

    // Forget agents whose journey ended.
    for (const [agentId, entry] of map) {
      const state = visual[agentId];
      if (!state?.journey) {
        clearTimeout(entry.timer);
        map.delete(agentId);
      }
    }
  }, [visual, dispatch, reducedMotion]);

  useEffect(() => {
    const map = scheduled.current;
    return () => {
      for (const entry of map.values()) clearTimeout(entry.timer);
      map.clear();
    };
  }, []);
}

const CLIP_CLASSES: Record<AgentClip, string> = {
  sleep: 'agent-clip-sleep',
  sit: 'agent-clip-sit',
  read: 'agent-clip-read',
  relax: 'agent-clip-relax',
  computer: 'agent-clip-computer',
  coffee: 'agent-clip-coffee',
  walk: 'agent-clip-walk',
  type: 'agent-clip-type',
  code: 'agent-clip-code',
  think: 'agent-clip-think',
  monitor: 'agent-clip-monitor',
  notes: 'agent-clip-notes',
  wait: 'agent-clip-wait',
  collaborate: 'agent-clip-collaborate',
};

export function clipClass(clip: AgentClip): string {
  return CLIP_CLASSES[clip];
}