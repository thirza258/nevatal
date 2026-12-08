/**
 * The `/agents` workspace section. The hook owns the transport, reconciliation
 * and persistence; the section renders the two buildings and inspector.
 */

import './agent-world.css';
import { useAgentWorld } from './useAgentWorld';
import AgentWorldSection from './AgentWorldSection';

export default function AgentWorldPage() {
  const world = useAgentWorld();
  return (
    <div className="h-full overflow-y-auto">
      <AgentWorldSection world={world} />
    </div>
  );
}