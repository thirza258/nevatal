import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { AgentRecord, AgentWorldSettings, AgentWorldState } from './types';
import type { AgentWorldApi } from './useAgentWorld';
import { initialAgentWorldState } from './reducer';
import { DEFAULT_SETTINGS, buildLayouts } from './layout';
import AgentWorldSection from './AgentWorldSection';

const at = '2026-12-08T10:00:00.000Z';

const maya: AgentRecord = {
  id: 'maya',
  name: 'Maya',
  provider: 'claude',
  profileId: 'profile-maya',
  appearance: { palette: 'ember', accessory: 'headphones' },
  project: { id: 'p-cloud', name: 'Nevatal Cloud', url: 'https://cloud.nevatal.id' },
  status: 'working',
  location: 'office',
  currentExecution: {
    id: 'exec-maya',
    task: 'Ship the billing bridge',
    progress: 0.4,
    startedAt: at,
    projectId: 'p-cloud',
  },
  recentActivity: [
    { id: 'a1', at, type: 'agent.execution.started', summary: 'Maya started the billing bridge.' },
  ],
  conversationUrl: 'https://chat.example/maya',
};

const kenji: AgentRecord = {
  id: 'kenji',
  name: 'Kenji',
  provider: 'openai',
  profileId: 'profile-kenji',
  appearance: { palette: 'ocean' },
  project: { id: 'p-rag', name: 'RAG Reader' },
  status: 'idle',
  location: 'apartment',
  lastCompletedExecution: {
    id: 'exec-kenji',
    task: 'Tune the reranker',
    progress: 1,
    startedAt: at,
    completedAt: at,
  },
  recentActivity: [],
};

const tomas: AgentRecord = {
  id: 'tomas',
  name: 'Tomas',
  provider: 'openrouter',
  profileId: 'profile-tomas',
  appearance: { palette: 'slate' },
  project: { id: 'p-genshin', name: 'Genshin Wall Gen' },
  status: 'failed',
  location: 'apartment',
  lastCompletedExecution: {
    id: 'exec-tomas',
    task: 'Rebuild the wallpaper pipeline',
    completedAt: at,
    error: 'Renderer exited with code 1',
  },
  recentActivity: [],
};

function makeWorld(over: {
  agents?: AgentRecord[];
  settings?: AgentWorldSettings;
  source?: AgentWorldState['source'];
} = {}): AgentWorldApi {
  const agents = over.agents ?? [maya, kenji, tomas];
  const settings = over.settings ?? {
    ...DEFAULT_SETTINGS,
    // Keep the fixture at two bays per floor so its room labels stay stable.
    apartmentsPerFloor: 2,
    desksPerFloor: 2,
    preview: true,
  };
  const state: AgentWorldState = {
    ...initialAgentWorldState(),
    agents: Object.fromEntries(agents.map((agent) => [agent.id, agent])),
    order: agents.map((agent) => agent.id),
    visual: {
      maya: { clip: 'type', location: 'office', phase: 'work', startedAt: 0 },
      kenji: { clip: 'sleep', location: 'apartment', phase: 'home', startedAt: 0 },
      tomas: { clip: 'sleep', location: 'apartment', phase: 'home', startedAt: 0 },
    },
    connection: 'live',
    source: over.source ?? 'preview',
    activity: [
      {
        id: 'act-1',
        at,
        type: 'agent.execution.started',
        summary: 'Maya started the billing bridge.',
      },
    ],
  };
  return {
    state,
    agents,
    layouts: buildLayouts(agents.length, settings),
    assignments: {
      apartments: Object.fromEntries(agents.map((agent, index) => [agent.id, index])),
      desks: Object.fromEntries(agents.map((agent, index) => [agent.id, index])),
    },
    settings,
    liveConfig: { kind: 'none' },
    liveConfigured: false,
    reducedMotion: true,
    updateSettings: vi.fn(),
    resetAssignments: vi.fn(),
    clearSavedSnapshot: vi.fn(),
  };
}

afterEach(cleanup);

describe('agent world section', () => {
  it('keeps inactive agents asleep at home and active agents working in the office', () => {
    render(<AgentWorldSection world={makeWorld()} />);

    expect(screen.getByRole('heading', { name: 'Apartment building' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Office building' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Kenji, Idle, sleeping, in Apartment 1B/ }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Tomas, Failed, sleeping, in Apartment 2A/ }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Maya, Working, typing, in Desk 1A/ }),
    ).toBeTruthy();
    expect(screen.getByText(/Preview mode: sample agents/)).toBeTruthy();
    expect(screen.getAllByText('Active').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Asleep').length).toBeGreaterThan(0);
  });

  it('opens readable details with project, task, placement and safe actions', () => {
    render(<AgentWorldSection world={makeWorld()} />);
    fireEvent.click(screen.getByRole('button', { name: /Maya, Working, typing/ }));

    const dialog = screen.getByRole('dialog', { name: 'Maya details' });
    expect(within(dialog).getByText('Ship the billing bridge')).toBeTruthy();
    expect(within(dialog).getByText('Nevatal Cloud')).toBeTruthy();
    expect(within(dialog).getByText('Apartment 1A · Desk 1A')).toBeTruthy();
    expect(within(dialog).getByText('40%')).toBeTruthy();
    expect(within(dialog).getByRole('progressbar').getAttribute('aria-valuenow')).toBe('40');
    expect(within(dialog).getByRole('link', { name: /Open conversation/ })).toBeTruthy();
    expect(within(dialog).getByRole('link', { name: /Open project/ })).toBeTruthy();
    expect(
      within(dialog).getByRole('button', { name: /View execution logs/ }),
    ).toHaveProperty('disabled', true);

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close agent details' }));
    expect(screen.queryByRole('dialog', { name: 'Maya details' })).toBeNull();
  });

  it('selects an agent from a room label and from the project roster', () => {
    render(<AgentWorldSection world={makeWorld()} />);
    fireEvent.click(screen.getByRole('button', { name: /Desk 1A, occupied by Maya/ }));
    expect(screen.getByRole('dialog', { name: 'Maya details' })).toBeTruthy();
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Maya details' })).getByRole('button', {
        name: 'Close agent details',
      }),
    );

    const roster = screen.getByRole('region', { name: 'Agents by project' });
    fireEvent.click(within(roster).getByRole('button', { name: /Agents by project/ }));
    expect(within(roster).getByText(/Nevatal Cloud/)).toBeTruthy();
    expect(within(roster).getByText(/RAG Reader/)).toBeTruthy();
    expect(within(roster).getByText(/Genshin Wall Gen/)).toBeTruthy();
    fireEvent.click(within(roster).getByRole('button', { name: /Kenji/ }));
    expect(screen.getByRole('dialog', { name: 'Kenji details' })).toBeTruthy();
  });

  it('opens environment settings and toggles preview', () => {
    const world = makeWorld();
    render(<AgentWorldSection world={world} />);
    fireEvent.click(screen.getByRole('button', { name: 'Environment settings' }));
    const settings = screen.getByRole('dialog', { name: 'Agent world settings' });
    const toggle = within(settings).getByRole('switch', { name: 'Use preview data' });
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(toggle);
    expect(world.updateSettings).toHaveBeenCalledWith({ preview: false });
    fireEvent.click(within(settings).getByRole('button', { name: 'Close settings' }));
    expect(screen.queryByRole('dialog', { name: 'Agent world settings' })).toBeNull();
  });

  it('offers clearly labelled preview when no agent is registered', () => {
    const world = makeWorld({
      agents: [],
      settings: { ...DEFAULT_SETTINGS, preview: false },
      source: 'none',
    });
    render(<AgentWorldSection world={world} />);
    expect(screen.getByText(/No agents registered yet/)).toBeTruthy();
    expect(screen.getByText('Not connected')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Preview sample agents' }));
    expect(world.updateSettings).toHaveBeenCalledWith({ preview: true });
  });

  it('exposes status as text as well as colour', () => {
    render(<AgentWorldSection world={makeWorld()} />);
    const mayaButton = screen.getByRole('button', { name: /Maya, Working, typing/ });
    expect(mayaButton.getAttribute('aria-label')).toMatch(/Working/);
    expect(within(mayaButton).getByText('Working')).toBeTruthy();
    const kenjiButton = screen.getByRole('button', { name: /Kenji, Idle, sleeping/ });
    expect(within(kenjiButton).getByText('Idle')).toBeTruthy();
  });
});