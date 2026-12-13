/**
 * The street/elevator between the buildings.
 *
 * Agents whose authoritative status says they are between buildings render
 * here rather than vanishing from both rooms. `to-office` walks right,
 * `to-home` walks left.
 */

import type { AgentRecord, VisualState } from './types';
import { PHASE_LABELS } from './presentation';
import PixelCharacter from './PixelCharacter';
import { useTranslation } from 'react-i18next';

export interface Commuter {
  agent: AgentRecord;
  visual: VisualState;
}

interface TransitLaneProps {
  commuters: Commuter[];
  compact: boolean;
  onSelectAgent: (agentId: string) => void;
}

export default function TransitLane({ commuters, compact, onSelectAgent }: TransitLaneProps) {
  const { t } = useTranslation('agentWorld');
  if (commuters.length === 0) return null;
  return (
    <div className="agent-transit" role="group" aria-label={t('inTransit')}>
      <span className="agent-transit__label">{compact ? t('inTransit') : t('inTransit')}</span>
      <div className="agent-transit__lane">
        {commuters.map(({ agent, visual }, index) => {
          const goingHome = visual.journey === 'to-home';
          const destination = goingHome ? 'home' : 'the office';
          return (
            <button
              key={agent.id}
              type="button"
              className={`agent-transit__walker${goingHome ? ' agent-transit__walker--left' : ''}`}
              style={{ animationDelay: `${(index % 4) * 0.12}s` }}
              onClick={() => onSelectAgent(agent.id)}
              aria-label={`${agent.name}, in transit ${PHASE_LABELS[visual.phase]}, heading to ${destination}. Open details.`}
              title={`${agent.name} — ${PHASE_LABELS[visual.phase]}`}
            >
              <PixelCharacter agent={agent} clip="walk" scale={compact ? 1 : 2} />
              {!compact && (
                <span className="agent-transit__name">
                  {agent.name}
                  <span aria-hidden="true">{goingHome ? ' ←' : ' →'}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}