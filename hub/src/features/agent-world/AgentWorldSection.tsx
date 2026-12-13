/**
 * Agent World as a workspace section.
 *
 * The two buildings are always visible side by side: agents that are not
 * working sleep in their apartments; active executions animate a character
 * out of the apartment, across the transit lane, into the office and onto its
 * desk. All status is authoritative; only the walk is timed locally.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import './agent-world.css';
import type { AgentRecord, BuildingKind, RoomSlot } from './types';
import type { AgentWorldApi } from './useAgentWorld';
import {
  BUILDING_LABELS,
  CONNECTION_LABELS,
  SOURCE_LABELS,
  countActive,
} from './presentation';
import { buildLayouts, slotByIndex } from './layout';
import { agentForSlot, assignAll } from './assignments';
import AgentBuilding from './AgentBuilding';
import AgentDetailsPanel from './AgentDetailsPanel';
import AgentWorldSettings from './AgentWorldSettings';
import ProjectRoster from './ProjectRoster';
import TransitLane from './TransitLane';
import { useTranslation } from 'react-i18next';

interface AgentWorldSectionProps {
  world: AgentWorldApi;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <span className="agent-stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </span>
  );
}

function BuildingPanel({
  world,
  kind,
  count,
  selectedAgentId,
  onSelectAgent,
  onSelectRoom,
}: {
  world: AgentWorldApi;
  kind: BuildingKind;
  count: number;
  selectedAgentId?: string;
  onSelectAgent: (agentId: string) => void;
  onSelectRoom: (slot: RoomSlot, building: BuildingKind) => void;
}) {
  const { layouts, assignments, state, reducedMotion } = world;
  const { t } = useTranslation('agentWorld');
  return (
    <section className={`agent-world-panel agent-world-panel--${kind}`} aria-label={BUILDING_LABELS[kind]}>
      <div className="agent-world-panel__head">
        <h3>{kind === 'apartment' ? t('apartment') : t('office')}</h3>
        <span className="agent-hint">
          {count} {kind === 'apartment' ? t('asleep') : t('working')}
        </span>
      </div>
      <AgentBuilding
        kind={kind}
        layout={layouts[kind]}
        assignments={kind === 'apartment' ? assignments.apartments : assignments.desks}
        agentsById={state.agents}
        visual={state.visual}
        selectedAgentId={selectedAgentId}
        onSelectAgent={onSelectAgent}
        onSelectRoom={onSelectRoom}
        compact={false}
        reducedMotion={reducedMotion}
        idPrefix={`agent-world-section-${kind}`}
      />
    </section>
  );
}


export default function AgentWorldSection({ world }: AgentWorldSectionProps) {
  const { t } = useTranslation('agentWorld');
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const { agents, state, assignments, settings, reducedMotion } = world;

  const selectedAgent = selectedAgentId ? state.agents[selectedAgentId] : undefined;

  // Opening an agent's details narrows the buildings. Drop to two bays per
  // floor so the rooms stay close to their full-width size, and derive the
  // placement for that temporary layout. The settings panel keeps the real
  // density so its controls match the stored value.
  const detailOpen = Boolean(selectedAgent);
  const displaySettings = useMemo(
    () => ({
      ...settings,
      apartmentsPerFloor: detailOpen
        ? Math.min(settings.apartmentsPerFloor, 2)
        : settings.apartmentsPerFloor,
      desksPerFloor: detailOpen ? Math.min(settings.desksPerFloor, 2) : settings.desksPerFloor,
    }),
    [settings, detailOpen],
  );
  const displayLayouts = useMemo(
    () => buildLayouts(state.order.length, displaySettings),
    [state.order.length, displaySettings],
  );
  const displayAssignments = useMemo(
    () =>
      assignAll(state.order, assignments, displayLayouts.apartment, displayLayouts.office)
        .assignments,
    [state.order, assignments, displayLayouts],
  );
  const displayWorld = useMemo(
    () => ({ ...world, layouts: displayLayouts, assignments: displayAssignments }),
    [world, displayLayouts, displayAssignments],
  );

  useEffect(() => {
    if (selectedAgentId && !state.agents[selectedAgentId]) setSelectedAgentId(undefined);
  }, [selectedAgentId, state.agents]);

  const selectAgent = (agentId: string) => {
    setSettingsOpen(false);
    setSelectedAgentId((current) => (current === agentId ? undefined : agentId));
  };

  const selectRoom = (slot: RoomSlot, building: BuildingKind) => {
    const map = building === 'apartment' ? displayAssignments.apartments : displayAssignments.desks;
    const agentId = agentForSlot(map, slot.index);
    if (agentId) selectAgent(agentId);
  };

  const clearSelection = () => setSelectedAgentId(undefined);

  const openSettings = () => {
    setSelectedAgentId(undefined);
    setSettingsOpen((open) => !open);
  };

  // On narrow layouts the details column sits under the buildings; bring it
  // into view when a character is selected.
  useEffect(() => {
    if (!selectedAgentId || typeof window === 'undefined') return;
    if (typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(max-width: 1279px)').matches) return;
    const target = asideRef.current;
    if (typeof target?.scrollIntoView === 'function') {
      target.scrollIntoView({
        block: 'nearest',
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [selectedAgentId, reducedMotion]);

  const homeCount = useMemo(
    () =>
      agents.filter(
        (agent) => (state.visual[agent.id]?.location ?? agent.location) === 'apartment',
      ).length,
    [agents, state.visual],
  );
  const officeCount = useMemo(
    () =>
      agents.filter((agent) => (state.visual[agent.id]?.location ?? agent.location) === 'office')
        .length,
    [agents, state.visual],
  );
  const commuters = useMemo(
    () =>
      agents
        .map((agent) => ({ agent, visual: state.visual[agent.id] }))
        .filter((entry) => entry.visual?.location === 'commuting'),
    [agents, state.visual],
  );
  const active = countActive(agents);

  const sourceKind = settings.preview
    ? 'preview'
    : world.liveConfigured
      ? 'live'
      : agents.length > 0
        ? 'saved'
        : 'none';
  const sourceText = settings.preview
    ? SOURCE_LABELS.preview
    : world.liveConfigured
      ? CONNECTION_LABELS[state.connection]
      : agents.length > 0
        ? 'Saved'
        : SOURCE_LABELS.none;
  const connecting =
    sourceKind === 'live' &&
    (state.connection === 'connecting' || state.connection === 'reconnecting');

  const placeFor = (agent: AgentRecord) => {
    const visual = state.visual[agent.id];
    if (visual?.location === 'office') {
      return `Desk ${slotByIndex(displayLayouts.office, displayAssignments.desks[agent.id])?.label ?? '—'}`;
    }
    if (visual?.location === 'commuting') return 'In transit';
    return `Apartment ${slotByIndex(displayLayouts.apartment, displayAssignments.apartments[agent.id])?.label ?? '—'}`;
  };

  const aside = settingsOpen ? (
    <AgentWorldSettings world={world} onClose={() => setSettingsOpen(false)} />
  ) : selectedAgent ? (
    <AgentDetailsPanel
      agent={selectedAgent}
      visual={state.visual[selectedAgent.id]}
      apartmentLabel={
        slotByIndex(displayLayouts.apartment, displayAssignments.apartments[selectedAgent.id])
          ?.label
      }
      deskLabel={slotByIndex(displayLayouts.office, displayAssignments.desks[selectedAgent.id])
        ?.label}
      onClose={clearSelection}
      variant="expanded"
    />
  ) : null;

  return (
    <section className="agent-world agent-world-section" aria-label="Nevatal agent world">
      <div className="agent-world-section__toolbar">
        <div className="agent-world-section__toolbar-left">
          <span className="agent-world-section__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <div className="agent-world-section__stats">
            <Stat label="Agents" value={agents.length} />
            <Stat label={t('active')} value={active} />
            <Stat label="Asleep" value={homeCount} />
          </div>
        </div>
        <div className="agent-world-section__controls">
          <span
            className={`agent-source-chip agent-source-chip--${sourceKind}`}
            title={
              settings.preview
                ? 'Sample data for preview; not live execution.'
                : world.liveConfigured
                  ? 'Real-time agent event stream.'
                  : 'No event source configured.'
            }
          >
            {sourceText}
          </span>
          <button
            type="button"
            className="agent-icon-button"
            onClick={openSettings}
            aria-label={t('environmentSettings')}
            aria-expanded={settingsOpen}
          >
            ⚙
          </button>
        </div>
      </div>

      {agents.length === 0 && (
        <div className="agent-world-section__notice" role="status">
          {connecting ? (
            <p>
              {state.connection === 'connecting'
                ? 'Connecting to the agent runtime…'
                : 'Reconnecting to the agent runtime…'}
            </p>
          ) : settings.preview ? (
            <p>{t('preparing')}</p>
          ) : (
            <>
              <p>
                No agents registered yet. Connect a runtime with the environment variables or
                turn on Preview to see the buildings populated.
              </p>
              <div className="agent-world-section__notice-actions">
                <button
                  type="button"
                  className="agent-primary-button"
                  onClick={() => world.updateSettings({ preview: true })}
                >
                  Preview sample agents
                </button>
                <button
                  type="button"
                  className="agent-secondary-button"
                  onClick={openSettings}
                >
                  Open settings
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <div className={`agent-world-layout${aside ? ' agent-world-layout--with-aside' : ''}`}>
        <div className="min-w-0">
          <TransitLane commuters={commuters} compact={false} onSelectAgent={selectAgent} />
          <div className={`agent-world-grid${detailOpen ? ' agent-world-grid--detail' : ''}`}>
            <BuildingPanel
              world={displayWorld}
              kind="apartment"
              count={homeCount}
              selectedAgentId={selectedAgentId}
              onSelectAgent={selectAgent}
              onSelectRoom={selectRoom}
            />
            <BuildingPanel
              world={displayWorld}
              kind="office"
              count={officeCount}
              selectedAgentId={selectedAgentId}
              onSelectAgent={selectAgent}
              onSelectRoom={selectRoom}
            />
          </div>
        </div>

        {aside && (
          <aside ref={asideRef} className="agent-world-aside">
            <div className="agent-world-aside__inner">{aside}</div>
          </aside>
        )}
      </div>

      <ProjectRoster
        agents={agents}
        selectedAgentId={selectedAgentId}
        onSelectAgent={selectAgent}
        placeFor={placeFor}
      />
    </section>
  );
}