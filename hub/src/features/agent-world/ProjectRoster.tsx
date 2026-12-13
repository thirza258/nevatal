/**
 * Project-grouped agent roster for the Agent World section.
 *
 * Grouping is by project id, never by merging agents: each agent appears once,
 * and agents without a project are listed separately. The roster is collapsed
 * into a disclosure so a studio with many projects stays compact.
 */

import { useId, useMemo, useState } from 'react';
import type { AgentRecord } from './types';
import { STATUS_DOT_TONES } from './presentation';
import { groupAgentsByProject } from './services';
import AgentStatusChip from './AgentStatusChip';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation('agentWorld');
  const [open, setOpen] = useState(false);
  const panelId = useId();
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
    <section className="agent-roster" aria-label={t('agentsByProject')}>
      <button
        type="button"
        className="agent-roster__summary"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="agent-roster__chevron" aria-hidden="true">
          {open ? '▾' : '▸'}
        </span>
        <span>{t('agentsByProject')}</span>
        <span className="agent-hint">
          {agents.length} {agents.length === 1 ? 'agent' : 'agents'} · {groups.length}{' '}
          {groups.length === 1 ? 'project' : 'projects'}
        </span>
      </button>

      {open && (
        <div id={panelId} className="agent-roster__groups">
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
              <h4>{t('noProject')}</h4>
              <ul>{unassigned.map(row)}</ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}