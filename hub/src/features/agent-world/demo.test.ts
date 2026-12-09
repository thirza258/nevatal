import { describe, expect, it } from 'vitest';
import { PROJECTS } from '../../data/projects';
import { createDemoSnapshot } from './demo';

describe('preview snapshot', () => {
  it('gives every project exactly one Claude profile', () => {
    const snapshot = createDemoSnapshot();
    const expectedCount = PROJECTS.length + 1; // projects plus the hub itself

    expect(snapshot.agents).toHaveLength(expectedCount);
    expect(snapshot.projects).toHaveLength(expectedCount);
    expect(new Set(snapshot.agents.map((agent) => agent.id)).size).toBe(expectedCount);
    expect(new Set(snapshot.agents.map((agent) => agent.profileId)).size).toBe(expectedCount);

    for (const project of PROJECTS) {
      const projectId = `project-${project.slug}`;
      const agent = snapshot.agents.find((entry) => entry.project?.id === projectId);

      expect(agent, project.slug).toBeDefined();
      expect(agent?.provider).toBe('claude');
      expect(agent?.profileId).toBe(`profile-${project.slug}`);
      expect(agent?.project?.name).toBe(project.name);
      expect(snapshot.projects.some((entry) => entry.id === projectId)).toBe(true);
    }

    const hub = snapshot.agents.find((entry) => entry.id === 'agent-nevatal-hub');
    expect(hub).toBeDefined();
    expect(hub?.provider).toBe('claude');
    expect(hub?.profileId).toBe('hub-maintainer');
    expect(hub?.project).toEqual({
      id: 'project-nevatal-hub',
      name: 'Nevatal Hub',
      url: 'https://nevatal.id',
    });
  });

  it('names agents after their project, with a studio fallback for long names', () => {
    const snapshot = createDemoSnapshot();
    const byProject = (slug: string) =>
      snapshot.agents.find((agent) => agent.project?.id === `project-${slug}`);

    expect(byProject('chattydesk')?.name).toBe('ChattyDesk');
    expect(byProject('ragreader')?.name).toBe('RAGReader');
    expect(byProject('genshinwallcraft')?.name).toBe('GenshinWallCraft');
    expect(byProject('english-practice')?.name).toBe('Nevatal...');
    expect(byProject('url-shortener')?.name).toBe('Nevatal...');
    expect(snapshot.agents.find((agent) => agent.id === 'agent-nevatal-hub')?.name).toBe(
      'Nevatal Hub',
    );
  });

  it('keeps every execution tied to its agent project', () => {
    const snapshot = createDemoSnapshot();

    for (const agent of snapshot.agents) {
      const execution = agent.currentExecution ?? agent.lastCompletedExecution;
      if (!execution) continue;
      expect(execution.projectId, agent.id).toBe(agent.project?.id);
    }
  });

  it('places agents where their status says they should be', () => {
    const snapshot = createDemoSnapshot();

    for (const agent of snapshot.agents) {
      const atWork = agent.status === 'working' || agent.status === 'paused';
      expect(agent.location, agent.id).toBe(atWork ? 'office' : 'apartment');
      if (atWork) expect(agent.currentExecution, agent.id).toBeDefined();
    }
  });
});