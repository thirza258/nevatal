/**
 * Read-only agent details.
 *
 * Everything here is text first: status, place, project, task, duration,
 * activity and the last execution. Links are rendered only for http(s) URLs
 * supplied by the runtime; otherwise the action is a disabled button with an
 * explanation rather than a dead link.
 */

import type { ReactNode } from 'react';
import type { AgentRecord, VisualState } from './types';
import {
  CLIP_LABELS,
  formatClock,
  formatDuration,
  safeUrl,
} from './presentation';
import { characterColorsForAgent } from './palette';
import { useNow } from './useAgentAnimation';
import AgentStatusChip from './AgentStatusChip';
import PixelCharacter from './PixelCharacter';
import { useTranslation } from 'react-i18next';

interface AgentDetailsPanelProps {
  agent: AgentRecord;
  visual?: VisualState;
  apartmentLabel?: string;
  deskLabel?: string;
  onClose: () => void;
  variant: 'compact' | 'expanded';
}

function durationBetween(start?: string, end?: string): string | undefined {
  if (!start) return undefined;
  const startMs = Date.parse(start);
  const endMs = end ? Date.parse(end) : Date.now();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return undefined;
  return formatDuration(endMs - startMs);
}

function ActionLink({
  href,
  children,
}: {
  href?: string;
  children: ReactNode;
}) {
  const url = safeUrl(href);
  if (!url) {
    return (
      <button
        type="button"
        disabled
        title="The agent runtime did not provide a link for this action."
        className="agent-action agent-action--disabled"
      >
        {children}
      </button>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      className="agent-action"
    >
      {children}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}

export default function AgentDetailsPanel({
  agent,
  visual,
  apartmentLabel,
  deskLabel,
  onClose,
  variant,
}: AgentDetailsPanelProps) {
  const { t } = useTranslation('agentWorld');
  const now = useNow(true);
  const colors = characterColorsForAgent(agent);
  const current = agent.currentExecution;
  const last = agent.lastCompletedExecution;
  const task = current?.task ?? last?.task;
  const project = agent.project;
  const location = visual?.location ?? agent.location;

  const startedMs = current?.startedAt ? Date.parse(current.startedAt) : NaN;
  const running =
    current && Number.isFinite(startedMs) && !Number.isNaN(startedMs)
      ? formatDuration(Math.max(0, now - startedMs))
      : undefined;
  const lastDuration = durationBetween(last?.startedAt, last?.completedAt);
  const progress =
    current?.progress != null ? Math.round(Math.min(1, Math.max(0, current.progress)) * 100) : undefined;
  const place =
    location === 'commuting'
      ? 'In transit'
      : location === 'office'
        ? `Desk ${deskLabel ?? '—'}`
        : `Apartment ${apartmentLabel ?? '—'}`;
  const activity = agent.recentActivity.slice(0, 5);

  return (
    <div
      className={`agent-details agent-details--${variant}`}
      role="dialog"
      aria-label={`${agent.name} details`}
      aria-modal={variant === 'compact' ? 'true' : undefined}
    >
      <div className="agent-details__head">
        <div>
          <p className="agent-eyebrow">{t('status')}</p>
          <h3 className="agent-details__name">{agent.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="agent-icon-button"
          aria-label={t('closeDetails')}
          autoFocus={variant === 'compact'}
        >
          ×
        </button>
      </div>

      <div className="agent-details__identity">
        <span
          className="agent-details__avatar"
          aria-hidden="true"
          title={`${colors.paletteName} appearance`}
        >
          <PixelCharacter agent={agent} clip="sit" scale={3} />
        </span>
        <div className="min-w-0">
          <AgentStatusChip status={agent.status} />
          <p className="agent-details__meta">
            <span className="agent-chip">{agent.provider}</span>
            <span className="agent-chip" title={agent.profileId || 'No profile id'}>
              {agent.profileId ? `profile ${agent.profileId}` : 'no profile id'}
            </span>
          </p>
          <p className="agent-details__meta">
            <span
              className="agent-swatch"
              style={{ backgroundColor: colors.hair }}
              title="Hair colour"
              aria-label={`Hair colour ${colors.hair}`}
            />
            <span
              className="agent-swatch"
              style={{ backgroundColor: colors.shirt }}
              title="Outfit colour"
              aria-label={`Outfit colour ${colors.shirt}`}
            />
            <span
              className="agent-swatch"
              style={{ backgroundColor: colors.skin }}
              title="Skin tone"
              aria-label={`Skin tone ${colors.skin}`}
            />
            <span className="agent-chip">{colors.paletteName}</span>
            {colors.accessory !== 'none' && <span className="agent-chip">{colors.accessory}</span>}
          </p>
        </div>
      </div>

      <dl className="agent-details__grid">
        <div>
          <dt>{t('status')}</dt>
          <dd>{t(agent.status === 'working' ? 'working' : agent.status)}</dd>
        </div>
        <div>
          <dt>{t('now')}</dt>
          <dd>
            {place}
            {visual ? ` · ${CLIP_LABELS[visual.clip]}` : ''}
          </dd>
        </div>
        <div>
          <dt>{t('location')}</dt>
          <dd>{location === 'apartment' ? t('apartment') : location === 'office' ? t('office') : t('inTransit')}</dd>
        </div>
        <div>
          <dt>{t('placement')}</dt>
          <dd>
            Apartment {apartmentLabel ?? '—'} · Desk {deskLabel ?? '—'}
          </dd>
        </div>
        <div>
          <dt>{t('project')}</dt>
          <dd>{project?.name ?? current?.projectId ?? 'None reported'}</dd>
        </div>
        <div>
          <dt>{t('runningFor')}</dt>
          <dd>{running ?? (lastDuration ? `Last run ${lastDuration}` : '—')}</dd>
        </div>
      </dl>

      {task && (
        <section className="agent-details__section" aria-label={t('currentTask')}>
          <div className="agent-details__section-head">
            <h4>{t('currentTask')}</h4>
            {progress != null && <span className="agent-mono">{progress}%</span>}
          </div>
          <p className="agent-details__task">{task}</p>
          {progress != null ? (
            <div
              className="agent-progress"
              role="progressbar"
              aria-label="Execution progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-valuetext={`${progress}%`}
            >
              <span className="agent-progress__fill" style={{ width: `${progress}%` }} />
            </div>
          ) : (
            <p className="agent-hint">{t('progressMissing')}</p>
          )}
        </section>
      )}

      {agent.status === 'failed' && (
        <p className="agent-error" role="alert">
          {last?.error || 'This execution failed.'}
        </p>
      )}

      <section className="agent-details__section" aria-label={t('recentActivity')}>
        <h4>{t('recentActivity')}</h4>
        {activity.length === 0 ? (
          <p className="agent-hint">{t('noActivity')}</p>
        ) : (
          <ol className="agent-activity">
            {activity.map((entry) => (
              <li key={entry.id}>
                <time dateTime={entry.at}>{formatClock(entry.at)}</time>
                <span>{entry.summary}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {last && (
        <section className="agent-details__section" aria-label="Last completed execution">
          <h4>Last completed execution</h4>
          <p className="agent-details__task">{last.task || last.id}</p>
          <p className="agent-hint">
            {last.completedAt ? `Finished ${formatClock(last.completedAt)}` : 'Completion time not reported'}
            {lastDuration ? ` · ${lastDuration}` : ''}
          </p>
          {last.error && <p className="agent-error">{last.error}</p>}
        </section>
      )}

      <div className="agent-details__actions">
        <ActionLink href={agent.conversationUrl}>{t('openConversation')}</ActionLink>
        <ActionLink href={project?.url}>{t('openProject')}</ActionLink>
        <ActionLink href={current?.logsUrl ?? last?.logsUrl}>{t('viewLogs')}</ActionLink>
        <ActionLink href={agent.profileUrl}>{t('inspectProfile')}</ActionLink>
      </div>

      <p className="agent-hint agent-details__privacy">
        Profile and project context stay separate. Credentials are never shown here.
      </p>
    </div>
  );
}