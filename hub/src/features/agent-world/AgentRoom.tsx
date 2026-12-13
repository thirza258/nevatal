/**
 * One apartment or desk bay. The room is a labelled group; its label chip is
 * a separate button so "select the room" never nests inside the character
 * button.
 */

import { memo } from 'react';
import type { AgentRecord, BuildingKind, RoomSlot, VisualState } from './types';
import RoomScene from './RoomScene';
import AgentCharacter from './AgentCharacter';
import { useTranslation } from 'react-i18next';

interface AgentRoomProps {
  kind: BuildingKind;
  slot: RoomSlot;
  agent?: AgentRecord;
  visual?: VisualState;
  compact: boolean;
  selectedAgentId?: string;
  onSelectAgent: (agentId: string) => void;
  onSelectRoom?: (slot: RoomSlot, building: BuildingKind) => void;
}

function AgentRoom({
  kind,
  slot,
  agent,
  visual,
  compact,
  selectedAgentId,
  onSelectAgent,
  onSelectRoom,
}: AgentRoomProps) {
  const { t } = useTranslation('agentWorld');
  const noun = kind === 'apartment'
    ? t('apartmentPlace', { defaultValue: 'Apartment' })
    : t('desk', { defaultValue: 'Desk' });
  const placeLabel = `${noun} ${slot.label}`;
  const roomLabel = agent
    ? t('roomOccupiedBy', { place: placeLabel, name: agent.name })
    : `${placeLabel}, ${t('vacant')}`;

  return (
    <div
      className={`agent-room agent-room--${kind}`}
      role="group"
      aria-label={roomLabel}
      data-floor={slot.floor + 1}
      data-room={slot.room}
    >
      <RoomScene kind={kind} variant={slot.index} />
      {agent && (
        <AgentCharacter
          agent={agent}
          visual={visual}
          kind={kind}
          placeLabel={placeLabel}
          compact={compact}
          selected={selectedAgentId === agent.id}
          onSelect={onSelectAgent}
        />
      )}
      {!agent && !compact && <span className="agent-vacant">{t('vacant')}</span>}
      {onSelectRoom ? (
        <button
          type="button"
          className="agent-room-label"
          onClick={() => onSelectRoom(slot, kind)}
          aria-label={t('showRoomDetails', { room: roomLabel })}
        >
          {slot.label}
        </button>
      ) : (
        <span className="agent-room-label" aria-hidden="true">
          {slot.label}
        </span>
      )}
    </div>
  );
}

export default memo(AgentRoom);