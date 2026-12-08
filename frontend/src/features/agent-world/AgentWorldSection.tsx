/**
 * Agent World as a workspace section.
 *
 * The two buildings are always visible side by side: agents that are not
 * working sleep in their apartments; active executions animate a character
 * out of the apartment, across the transit lane, into the office and onto its
 * desk. All status is authoritative; only the walk is timed locally.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import type { AgentRecord, BuildingKind, RoomSlot } from './types';
import type { AgentWorldApi } from './useAgentWorld';
import {
  BUILDING_LABELS,
  CONNECTION_LABELS,
  SOURCE_LABELS,
  countActive,
  formatClock,
} from './presentation';
import { slotByIndex } from './layout';
import { agentForSlot } from './assignments';
import AgentBuilding from './AgentBuilding';
import AgentDetailsPanel from './AgentDetailsPanel';
import AgentWorldSettings from './AgentWorldSettings';
import ProjectRoster from './ProjectRoster';
import TransitLane from './TransitLane';

interface AgentWorldSectionProps {
  world: AgentWorldApi;
}

function PixelMark() {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className="agent-mark"
    >
      <rect x={1} y={1} width={6} height={1} fill="#f2b74b" />
      <rect x={0} y={2} width={8} height={5} fill="#2f3e57" />
      <rect x={1} y={3} width={2} height={1} fill="#8fe3f0" />
      <rect x={5} y={3} width={2} height={1} fill="#8fe3f0" />
      <rect x={1} y={5} width={2} height={1} fill="#8fe3f0" />
      <rect x={5} y={5} width={2} height={1} fill="#f2b74b" />
      <rect x={0} y={7} width={8} height={1} fill="#111827" />
    </svg>
  );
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
  return (
    <section className={`agent-world-panel agent-world-panel--${kind}`} aria-label={BUILDING_LABELS[kind]}>
      <div className="agent-world-panel__head">
        <h2>{BUILDING_LABELS[kind]}</h2>
        <span className="agent-hint">
          {count} {kind === 'apartment' ? 'asleep' : 'working'}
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

function OverviewCard({
  world,
  homeCount,
  officeCount,
  active,
  onOpenSettings,
}: {
  world: AgentWorldApi;
  homeCount: number;
  officeCount: number;
  active: number;
  onOpenSettings: () => void;
}) {
  const latest = world.state.activity[0];
  return (
    <div className="agent-overview">
      <p className="agent-eyebrow">Environment</p>
      <h2>Inspect an agent</h2>
      <p className="agent-hint">
        Select a character or a room label to see its provider, profile, project, task,
        running time and recent activity.
      </p>
      <dl className="agent-overview__stats">
        <div>
          <dt>Active</dt>
          <dd>{active}</dd>
        </div>
        <div>
          <dt>Asleep</dt>
          <dd>{homeCount}</dd>
        </div>
        <div>
          <dt>At desks</dt>
          <dd>{officeCount}</dd>
        </div>
      </dl>
      <ul className="agent-overview__legend">
        <li>
          <span className="agent-status-dot bg-emerald-400" aria-hidden="true" /> Working at an
          office desk
        </li>
        <li>
          <span className="agent-status-dot bg-slate-400" aria-hidden="true" /> Sleeping at home
        </li>
        <li>
          <span className="agent-status-dot bg-sky-400" aria-hidden="true" /> Walking between
          buildings
        </li>
      </ul>
      {latest && (
        <p className="agent-overview__latest" aria-live="polite">
          <span className="agent-eyebrow">Latest</span>
          <span>
            <time dateTime={latest.at}>{formatClock(latest.at)}</time> {latest.summary}
          </span>
        </p>
      )}
      <div className="agent-overview__actions">
        <button type="button" className="agent-secondary-button" onClick={onOpenSettings}>
          Open settings
        </button>
      </div>
      <p className="agent-hint">
        Profile and project context stay separate; credentials from the runtime are never
        rendered.
      </p>
    </div>
  );
}

export default function AgentWorldSection({ world }: AgentWorldSectionProps) {
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const { agents, state, layouts, assignments, settings, reducedMotion } = world;

  const selectedAgent = selectedAgentId ? state.agents[selectedAgentId] : undefined;

  useEffect(() => {
    if (selectedAgentId && !state.agents[selectedAgentId]) setSelectedAgentId(undefined);
  }, [selectedAgentId, state.agents]);

  const selectAgent = (agentId: string) => {
    setSettingsOpen(false);
    setSelectedAgentId((current) => (current === agentId ? undefined : agentId));
  };

  const selectRoom = (slot: RoomSlot, building: BuildingKind) => {
    const map = building === 'apartment' ? assignments.apartments : assignments.desks;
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
      return `Desk ${slotByIndex(layouts.office, assignments.desks[agent.id])?.label ?? '—'}`;
    }
    if (visual?.location === 'commuting') return 'In transit';
    return `Apartment ${slotByIndex(layouts.apartment, assignments.apartments[agent.id])?.label ?? '—'}`;
  };

  return (
    <section className="agent-world agent-world-section" aria-label="Nevatal agent world">
      <header className="agent-world-section__head">
        <div>
          <p className="agent-eyebrow">Nevatal · live environment</p>
          <h1 className="agent-world-section__title">
            <PixelMark />
            Agent World
          </h1>
          <p className="agent-world-section__subtitle">
            Agents that are not working sleep in the apartment building. When an execution
            starts, the character wakes, walks through the transit lane and works at its office
            desk; when it finishes, it walks home and goes back to sleep.
          </p>
        </div>
        <div className="agent-world-section__stats">
          <Stat label="Agents" value={agents.length} />
          <Stat label="Active" value={active} />
          <Stat label="Asleep" value={homeCount} />
          <Stat label="At desks" value={officeCount} />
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
            aria-label="Environment settings"
            aria-expanded={settingsOpen}
          >
            ⚙
          </button>
        </div>
      </header>

      {settings.preview && (
        <p className="agent-banner agent-world-section__banner" role="status">
          Preview mode: sample agents are shown for inspection and are not live execution data.
        </p>
      )}

      {agents.length === 0 && (
        <div className="agent-world-section__notice" role="status">
          {connecting ? (
            <p>
              {state.connection === 'connecting'
                ? 'Connecting to the agent runtime…'
                : 'Reconnecting to the agent runtime…'}
            </p>
          ) : (
            <>
              <p>
                No agents registered yet. Connect a runtime with the environment variables or
                turn on Preview to see the buildings populated.
              </p>
              <div className="agent-world-section__notice-actions">
                {!settings.preview && (
                  <button
                    type="button"
                    className="agent-primary-button"
                    onClick={() => world.updateSettings({ preview: true })}
                  >
                    Preview sample agents
                  </button>
                )}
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

      <div className="agent-world-layout">
        <div className="min-w-0">
          <TransitLane commuters={commuters} compact={false} onSelectAgent={selectAgent} />
          <div className="agent-world-grid">
            <BuildingPanel
              world={world}
              kind="apartment"
              count={homeCount}
              selectedAgentId={selectedAgentId}
              onSelectAgent={selectAgent}
              onSelectRoom={selectRoom}
            />
            <BuildingPanel
              world={world}
              kind="office"
              count={officeCount}
              selectedAgentId={selectedAgentId}
              onSelectAgent={selectAgent}
              onSelectRoom={selectRoom}
            />
          </div>
        </div>

        <aside ref={asideRef} className="agent-world-aside">
          {settingsOpen ? (
            <AgentWorldSettings world={world} onClose={() => setSettingsOpen(false)} />
          ) : selectedAgent ? (
            <AgentDetailsPanel
              agent={selectedAgent}
              visual={state.visual[selectedAgent.id]}
              apartmentLabel={
                slotByIndex(layouts.apartment, assignments.apartments[selectedAgent.id])?.label
              }
              deskLabel={slotByIndex(layouts.office, assignments.desks[selectedAgent.id])?.label}
              onClose={clearSelection}
              variant="expanded"
            />
          ) : (
            <OverviewCard
              world={world}
              homeCount={homeCount}
              officeCount={officeCount}
              active={active}
              onOpenSettings={openSettings}
            />
          )}
        </aside>
      </div>

      <ProjectRoster
        agents={agents}
        selectedAgentId={selectedAgentId}
        onSelectAgent={selectAgent}
        placeFor={placeFor}
      />

      <p className="agent-world-section__footnote">
        Every character and room label is keyboard-selectable, status is written as text as well
        as colour, and motion follows your reduced-motion preference.
      </p>
    </section>
  );
}