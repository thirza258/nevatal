import { describe, expect, it } from 'vitest';
import { PROJECTS } from '../../data/projects';
import { createDemoSnapshot } from './demo';

describe('preview snapshot', () => {
  it('gives every project exactly one Claude profile', () => {
    const snapshot = createDemoSnapshot();

    expect(snapshot.agents).toHaveLength(PROJECTS.length);
    expect(snapshot.projects).toHaveLength(PROJECTS.length);
    expect(new Set(snapshot.agents.map((agent) => agent.id)).size).toBe(PROJECTS.length);
    expect(new Set(snapshot.agents.map((agent) => agent.profileId)).size).toBe(PROJECTS.length);

    for (const project of PROJECTS) {
      const projectId = `project-${project.slug}`;
      const agent = snapshot.agents.find((entry) => entry.project?.id === projectId);

      expect(agent, project.slug).toBeDefined();
      expect(agent?.provider).toBe('claude');
      expect(agent?.profileId).toBe(`profile-${project.slug}`);
      expect(agent?.project?.name).toBe(project.name);
      expect(snapshot.projects.some((entry) => entry.id === projectId)).toBe(true);
    }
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