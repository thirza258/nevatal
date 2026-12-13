/**
 * Environment settings. Preview is an explicit switch and the source panel
 * names exactly which environment variables would connect a runtime; no
 * credential is ever entered, stored or displayed here.
 */

import type { AgentWorldApi } from './useAgentWorld';
import { CONNECTION_LABELS, SOURCE_LABELS } from './presentation';
import { MAX_ROOMS_PER_FLOOR, MIN_ROOMS_PER_FLOOR } from './layout';
import { TRANSPORT_ENV_KEYS } from './transport';
import { useTranslation } from 'react-i18next';

interface AgentWorldSettingsProps {
  world: AgentWorldApi;
  onClose: () => void;
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="agent-setting-row">
      <span>{label}</span>
      <div className="agent-stepper">
        <button
          type="button"
          className="agent-stepper__button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <output aria-label={`${label} value`}>{value}</output>
        <button
          type="button"
          className="agent-stepper__button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function AgentWorldSettings({ world, onClose }: AgentWorldSettingsProps) {
  const { t } = useTranslation('agentWorld');
  const { settings, state, liveConfig, updateSettings, resetAssignments, clearSavedSnapshot } = world;
  const source =
    settings.preview ? 'preview' : liveConfig.kind === 'none' ? 'none' : 'live';

  return (
    <div className="agent-settings" role="dialog" aria-label="Agent world settings">
      <div className="agent-settings__head">
        <h3>{t('environmentSettings')}</h3>
        <button type="button" className="agent-icon-button" onClick={onClose} aria-label={t('closeSettings')}>
          ×
        </button>
      </div>

      <div className="agent-setting-row">
        <span>
          Preview data
          <small className="agent-setting-note">
            Sample agents, labelled Preview everywhere. Never presented as live.
          </small>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={settings.preview}
          aria-label={t('usePreview')}
          className={`agent-switch${settings.preview ? ' agent-switch--on' : ''}`}
          onClick={() => updateSettings({ preview: !settings.preview })}
        >
          <span className="agent-switch__thumb" />
        </button>
      </div>

      <div className="agent-settings__group" aria-label={t('buildingLayout')}>
        <Stepper
          label="Apartments per floor"
          value={settings.apartmentsPerFloor}
          min={MIN_ROOMS_PER_FLOOR}
          max={MAX_ROOMS_PER_FLOOR}
          onChange={(apartmentsPerFloor) => updateSettings({ apartmentsPerFloor })}
        />
        <Stepper
          label="Desks per floor"
          value={settings.desksPerFloor}
          min={MIN_ROOMS_PER_FLOOR}
          max={MAX_ROOMS_PER_FLOOR}
          onChange={(desksPerFloor) => updateSettings({ desksPerFloor })}
        />
        <Stepper
          label="Extra apartment floors"
          value={settings.extraApartmentFloors}
          min={0}
          max={8}
          onChange={(extraApartmentFloors) => updateSettings({ extraApartmentFloors })}
        />
        <Stepper
          label="Extra office floors"
          value={settings.extraOfficeFloors}
          min={0}
          max={8}
          onChange={(extraOfficeFloors) => updateSettings({ extraOfficeFloors })}
        />
      </div>

      <div className="agent-settings__group">
        <p className="agent-eyebrow">{t('eventSource')}</p>
        <p className="agent-setting-value">
          <span className="agent-chip">Source: {SOURCE_LABELS[source]}</span>
          <span className="agent-chip">Connection: {CONNECTION_LABELS[state.connection]}</span>
        </p>
        {liveConfig.kind === 'none' && !liveConfig.stateUrl ? (
          <p className="agent-hint">
            No live source configured. Set <code>{TRANSPORT_ENV_KEYS.events}</code> (SSE or
            WebSocket URL) and optionally <code>{TRANSPORT_ENV_KEYS.state}</code> for the initial
            snapshot, then rebuild. Preview works without a source.
          </p>
        ) : (
          <>
            <dl className="agent-settings__source">
              <div>
                <dt>{t('transport')}</dt>
                <dd>{liveConfig.kind === 'none' ? 'snapshot only' : liveConfig.kind}</dd>
              </div>
              {liveConfig.eventsUrl && (
                <div>
                  <dt>{t('events')}</dt>
                  <dd className="agent-mono">{liveConfig.eventsUrl}</dd>
                </div>
              )}
              {liveConfig.stateUrl && (
                <div>
                  <dt>{t('snapshot')}</dt>
                  <dd className="agent-mono">{liveConfig.stateUrl}</dd>
                </div>
              )}
            </dl>
            {liveConfig.kind === 'none' && (
              <p className="agent-hint">
                Snapshot only: the world fetched the initial roster once. Add{' '}
                <code>{TRANSPORT_ENV_KEYS.events}</code> for real-time updates.
              </p>
            )}
          </>
        )}
        {world.lastError && <p className="agent-error">{world.lastError}</p>}
      </div>

      <div className="agent-settings__group">
        <p className="agent-eyebrow">{t('placementTitle')}</p>
        <p className="agent-hint">
          Apartments and desks are sticky and saved between sessions. Resetting only clears the
          saved slots; agents are re-seated by roster order.
        </p>
        <div className="agent-settings__buttons">
          <button type="button" className="agent-secondary-button" onClick={resetAssignments}>
            Reset placements
          </button>
          <button type="button" className="agent-secondary-button" onClick={clearSavedSnapshot}>
            Clear saved snapshot
          </button>
        </div>
      </div>

      <p className="agent-hint">
        Motion follows your system's reduced-motion preference. Status, location and activity are
        always available as text.
      </p>
    </div>
  );
}