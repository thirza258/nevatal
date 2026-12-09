/**
 * The interactive character button. One tab stop per agent; its accessible
 * label carries name, status, activity, project and place, so the world is
 * fully usable without seeing the pixel art.
 */

import { memo } from 'react';
import type { AgentRecord, AgentClip, BuildingKind, VisualState } from './types';
import {
  CLIP_LABELS,
  STATUS_DOT_TONES,
  STATUS_LABELS,
  homeClip,
  officeClip,
} from './presentation';
import { clipClass } from './useAgentAnimation';
import { spotForClip } from './positions';
import PixelCharacter from './PixelCharacter';

interface AgentCharacterProps {
  agent: AgentRecord;
  visual?: VisualState;
  kind: BuildingKind;
  placeLabel: string;
  compact: boolean;
  selected?: boolean;
  onSelect: (agentId: string) => void;
}

function AgentCharacter({
  agent,
  visual,
  kind,
  placeLabel,
  compact,
  selected = false,
  onSelect,
}: AgentCharacterProps) {
  const clip: AgentClip =
    visual?.clip ?? (kind === 'apartment' ? homeClip(agent.status) : officeClip(agent));
  const spot = spotForClip(kind, clip);
  const task = agent.currentExecution?.task;
  const project = agent.project?.name;
  const label = [
    agent.name,
    STATUS_LABELS[agent.status],
    CLIP_LABELS[clip],
    `in ${placeLabel}`,
    project ? `project ${project}` : 'no project',
    task ? `task ${task}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  const accessibilityLabel = `${label}. Press Enter to open details.`;
  const walking = visual?.clip === 'walk';

  return (
    <button
      type="button"
      className={`agent-character ${clipClass(clip)}${selected ? ' agent-character--selected' : ''}`}
      style={{ left: spot.left, bottom: spot.bottom }}
      onClick={() => onSelect(agent.id)}
      aria-label={accessibilityLabel}
      aria-pressed={selected}
      title={accessibilityLabel}
      data-agent-id={agent.id}
      data-clip={clip}
      data-walking={walking ? 'true' : undefined}
    >
      {!compact && <span className="agent-name-tag">{agent.name}</span>}
      <span
        className={`agent-status-dot ${STATUS_DOT_TONES[agent.status]}`}
        aria-hidden="true"
      />
      <span className="agent-sprite-scale">
        <PixelCharacter agent={agent} clip={clip} scale={compact ? 2 : 4} />
      </span>
      {agent.status === 'failed' && (
        <span className="agent-alert" aria-hidden="true">
          !
        </span>
      )}
      {agent.status === 'paused' && (
        <span className="agent-pause" aria-hidden="true">
          ❚❚
        </span>
      )}
      <span className="sr-only">{STATUS_LABELS[agent.status]}</span>
    </button>
  );
}

export default memo(AgentCharacter);