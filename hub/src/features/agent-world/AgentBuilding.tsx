/**
 * A cutaway building: floors stacked top-down, rooms side by side, with a
 * floor plate on the left of every row. Floors beyond the visible area are
 * cheap to keep mounted thanks to `content-visibility: auto`.
 */

import { useMemo } from 'react';
import type {
  AgentRecord,
  BuildingKind,
  BuildingLayout,
  RoomSlot,
  VisualState,
} from './types';
import { BUILDING_LABELS } from './presentation';
import { floorsTopDown } from './layout';
import AgentRoom from './AgentRoom';

interface AgentBuildingProps {
  kind: BuildingKind;
  layout: BuildingLayout;
  assignments: Record<string, number>;
  agentsById: Record<string, AgentRecord>;
  visual: Record<string, VisualState>;
  selectedAgentId?: string;
  onSelectAgent: (agentId: string) => void;
  onSelectRoom?: (slot: RoomSlot, building: BuildingKind) => void;
  compact: boolean;
  reducedMotion: boolean;
  /** Prefix for scroll targets; required when two buildings share a page. */
  idPrefix?: string;
}

function AgentBuilding({
  kind,
  layout,
  assignments,
  agentsById,
  visual,
  selectedAgentId,
  onSelectAgent,
  onSelectRoom,
  compact,
  reducedMotion,
  idPrefix = `agent-world-${kind}`,
}: AgentBuildingProps) {
  const slotAgents = useMemo(() => {
    const map = new Map<number, string>();
    for (const [agentId, slot] of Object.entries(assignments)) {
      if (!map.has(slot)) map.set(slot, agentId);
    }
    return map;
  }, [assignments]);

  const floorId = (floor: number) => `${idPrefix}-floor-${floor + 1}`;

  const scrollToFloor = (floor: number) => {
    if (typeof document === 'undefined') return;
    const target = document.getElementById(floorId(floor));
    target?.scrollIntoView({
      block: 'center',
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      className={`agent-building agent-building--${kind}`}
      aria-label={BUILDING_LABELS[kind]}
    >
      {!compact && (
        <div className="agent-building__roof" aria-hidden="true">
          <span className="agent-building__roof-light" />
          <span className="agent-building__roof-light" />
          <span className="agent-building__roof-light" />
        </div>
      )}

      {!compact && (
        <div className="agent-building__floors-nav" aria-label={`${BUILDING_LABELS[kind]} floor navigation`}>
          {floorsTopDown(layout).map((floor) => (
            <button
              key={floor.floor}
              type="button"
              className="agent-floor-chip"
              onClick={() => scrollToFloor(floor.floor)}
              aria-label={`Scroll to ${floor.label}`}
            >
              F{floor.floor + 1}
            </button>
          ))}
        </div>
      )}

      <div className="agent-building__floors">
        {floorsTopDown(layout).map((floor) => (
          <section
            key={floor.floor}
            id={floorId(floor.floor)}
            className="agent-floor"
            aria-label={floor.label}
            style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 120px' }}
          >
            <div className="agent-floor__plate" aria-hidden="true">
              <span>F{floor.floor + 1}</span>
            </div>
            <div
              className="agent-floor__rooms"
              style={{ gridTemplateColumns: `repeat(${layout.roomsPerFloor}, minmax(0, 1fr))` }}
            >
              {floor.rooms.map((slot) => {
                const agentId = slotAgents.get(slot.index);
                const agent = agentId ? agentsById[agentId] : undefined;
                const state = agent ? visual[agent.id] : undefined;
                const inThisBuilding =
                  agent &&
                  (state?.location ?? agent.location) ===
                    (kind === 'apartment' ? 'apartment' : 'office');
                return (
                  <AgentRoom
                    key={slot.index}
                    kind={kind}
                    slot={slot}
                    agent={inThisBuilding ? agent : undefined}
                    visual={inThisBuilding ? state : undefined}
                    compact={compact}
                    selectedAgentId={selectedAgentId}
                    onSelectAgent={onSelectAgent}
                    onSelectRoom={onSelectRoom}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

export default AgentBuilding;