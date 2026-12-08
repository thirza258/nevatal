import { describe, expect, it } from 'vitest';
import {
  JOURNEY_STEPS,
  clipForPhase,
  countActive,
  formatDuration,
  homeClip,
  isActiveStatus,
  safeUrl,
} from './presentation';
import type { AgentRecord } from './types';

const agent = (over: Partial<AgentRecord> = {}): AgentRecord => ({
  id: 'agent-1',
  name: 'Maya',
  provider: 'claude',
  profileId: 'profile-1',
  appearance: {},
  status: 'idle',
  location: 'apartment',
  recentActivity: [],
  ...over,
});

describe('safe links', () => {
  it('keeps http and https', () => {
    expect(safeUrl('https://nevatal.id/path')).toBe('https://nevatal.id/path');
    expect(safeUrl('http://localhost:8000/x')).toBe('http://localhost:8000/x');
  });

  it('refuses executable and data schemes', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(safeUrl('vbscript:msgbox(1)')).toBeUndefined();
    expect(safeUrl('')).toBeUndefined();
    expect(safeUrl(undefined)).toBeUndefined();
  });

  it('refuses links that carry their own credentials or are absurdly long', () => {
    expect(safeUrl('https://user:secret@example.com/')).toBeUndefined();
    expect(safeUrl(`https://example.com/${'a'.repeat(2100)}`)).toBeUndefined();
  });
});

describe('durations', () => {
  it('formats seconds, minutes and hours', () => {
    expect(formatDuration(0)).toBe('0s');
    expect(formatDuration(500)).toBe('0s');
    expect(formatDuration(65_000)).toBe('1m 05s');
    expect(formatDuration(3_600_000)).toBe('1h 00m');
    expect(formatDuration(3_661_000)).toBe('1h 01m');
    expect(formatDuration(-5)).toBe('0s');
    expect(formatDuration(Number.NaN)).toBe('0s');
  });
});

describe('animation choices', () => {
  it('keeps inactive agents asleep in the apartment', () => {
    expect(homeClip()).toBe('sleep');
    expect(homeClip('idle')).toBe('sleep');
    expect(homeClip('failed')).toBe('sleep');
    expect(homeClip('completed')).toBe('sleep');
    expect(homeClip('disconnected')).toBe('sleep');
    expect(homeClip('starting')).toBe('coffee');
  });

  it('ends both journeys on a settled phase', () => {
    for (const journey of ['to-office', 'to-home'] as const) {
      const steps = JOURNEY_STEPS[journey];
      expect(steps[steps.length - 1].duration).toBe(0);
      expect(['work', 'home']).toContain(steps[steps.length - 1].phase);
    }
  });

  it('selects the work clip when the journey settles', () => {
    const working = agent({ status: 'working', location: 'office' });
    expect(clipForPhase('to-office', 'work', working)).not.toBe('walk');
    expect(clipForPhase('to-home', 'home', agent({ status: 'failed' }))).toBe('sleep');
  });
});

describe('active count', () => {
  it('counts starting, working and paused agents', () => {
    const agents = [
      agent({ id: 'a', status: 'working' }),
      agent({ id: 'b', status: 'starting' }),
      agent({ id: 'c', status: 'paused' }),
      agent({ id: 'd', status: 'idle' }),
      agent({ id: 'e', status: 'failed' }),
    ];
    expect(countActive(agents)).toBe(3);
    expect(isActiveStatus('disconnected')).toBe(false);
  });
});