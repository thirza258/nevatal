/**
 * Project-grouped agent roster for the Agent World section.
 *
 * Grouping is by project id, never by merging agents: each agent appears once,
 * and agents without a project are listed separately.
 */

import { useMemo } from 'react';
import type { AgentRecord } from './types';
import { STATUS_DOT_TONES } from './presentation';
import { groupAgentsByProject } from './services';
import AgentStatusChip from './AgentStatusChip';

interface ProjectRosterProps {
  agents: AgentRecord[];
  selectedAgentId?: string;
  onSelectAgent: (agentId: string) => void;
  placeFor: (agent: AgentRecord) => string;
}

export default function ProjectRoster({
  agents,
  selectedAgentId,
  onSelectAgent,
  placeFor,
}: ProjectRosterProps) {
  const { groups, unassigned } = useMemo(() => groupAgentsByProject(agents), [agents]);

  const row = (agent: AgentRecord) => (
    <li key={agent.id}>
      <button
        type="button"
        className={`agent-roster__row${selectedAgentId === agent.id ? ' agent-roster__row--selected' : ''}`}
        onClick={() => onSelectAgent(agent.id)}
        aria-pressed={selectedAgentId === agent.id}
      >
        <span className={`agent-status-dot ${STATUS_DOT_TONES[agent.status]}`} aria-hidden="true" />
        <span className="agent-roster__name">{agent.name}</span>
        <span className="agent-roster__place">{placeFor(agent)}</span>
        <AgentStatusChip status={agent.status} />
      </button>
    </li>
  );

  return (
    <section className="agent-roster" aria-label="Agents by project">
      <h3>Agents by project</h3>
      {groups.map((group) => (
        <div key={group.project.id} className="agent-roster__group">
          <h4>
            {group.project.name}
            <span className="agent-hint"> · {group.agents.length}</span>
          </h4>
          <ul>{group.agents.map(row)}</ul>
        </div>
      ))}
      {unassigned.length > 0 && (
        <div className="agent-roster__group">
          <h4>No project</h4>
          <ul>{unassigned.map(row)}</ul>
        </div>
      )}
    </section>
  );
}