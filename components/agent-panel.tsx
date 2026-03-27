'use client'

import type { Agent } from '@/lib/simulation-types'

const STATE_COLORS: Record<string, string> = {
  IDLE:        'text-slate-400',
  MOVING:      'text-yellow-400',
  THINKING:    'text-purple-400',
  MEETING:     'text-cyan-400',
  WORKING:     'text-green-400',
}

const STATE_DOT: Record<string, string> = {
  IDLE:        'bg-slate-500',
  MOVING:      'bg-yellow-400',
  THINKING:    'bg-purple-400',
  MEETING:     'bg-cyan-400',
  WORKING:     'bg-green-400',
}

interface AgentPanelProps {
  agents: Agent[]
}

export function AgentPanel({ agents }: AgentPanelProps) {
  return (
    <div className="flex flex-col gap-2 h-full overflow-y-auto pr-1">
      <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1 px-1">
        AI Agents — {agents.length} Online
      </div>
      {agents.map(agent => (
        <div
          key={agent.id}
          className="rounded-lg border border-border bg-card p-3 flex flex-col gap-2"
          style={{ borderLeftColor: agent.color, borderLeftWidth: '3px' }}
        >
          {/* Header row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse"
                style={{ backgroundColor: agent.color }}
              />
              <span className="text-xs font-bold font-mono text-foreground">{agent.role}</span>
            </div>
            <span className={`text-[10px] font-mono font-semibold uppercase tracking-wider ${STATE_COLORS[agent.state]}`}>
              {agent.state}
            </span>
          </div>

          {/* Task */}
          <div className="text-[11px] font-mono text-muted-foreground leading-relaxed truncate">
            {agent.task}
          </div>

          {/* Progress bar */}
          {agent.state === 'WORKING' && (
            <div className="w-full bg-secondary rounded-full h-1">
              <div
                className="h-1 rounded-full transition-all duration-500"
                style={{ width: `${agent.progress}%`, backgroundColor: agent.color }}
              />
            </div>
          )}

          {/* Chat bubble */}
          {agent.bubbleText && (
            <div
              className="text-[10px] font-mono rounded px-2 py-1 leading-relaxed"
              style={{
                background: `${agent.color}14`,
                border: `1px solid ${agent.color}40`,
                color: agent.color,
              }}
            >
              &quot;{agent.bubbleText}&quot;
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
