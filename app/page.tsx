'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useSimulation } from '@/lib/use-simulation'
import { AgentPanel } from '@/components/agent-panel'
import { ActivityLogPanel } from '@/components/activity-log'
import { ProjectTable } from '@/components/project-table'

// Dynamically import to avoid SSR issues with Three.js
const SimulationViewer = dynamic(
  () => import('@/components/simulation-viewer').then(m => ({ default: m.SimulationViewer })),
  { ssr: false, loading: () => <div className="w-full h-full rounded-xl bg-card border border-border flex items-center justify-center"><span className="text-muted-foreground font-mono text-sm">Loading 3D Scene...</span></div> }
)

type ActiveView = '3d' | 'projects'

export default function Page() {
  const { state, startSimulation, stopSimulation } = useSimulation()
  const [activeView, setActiveView] = useState<ActiveView>('3d')

  const completedCount = state.projects.filter(p => p.status === 'Completed').length
  const inProgressCount = state.projects.filter(p => p.status === 'In Progress').length

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="flex items-center justify-between px-4 h-14 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-7 h-7 rounded bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold font-mono text-foreground leading-none">AI Company Simulator</span>
              <span className="text-[10px] font-mono text-muted-foreground leading-none">Autonomous E-Course Production</span>
            </div>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-xs font-mono text-muted-foreground">{completedCount} Completed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
              <span className="text-xs font-mono text-muted-foreground">{inProgressCount} In Progress</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${state.isRunning ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`} />
              <span className="text-xs font-mono text-muted-foreground">
                {state.isRunning ? `Cycle #${state.cycleCount}` : 'Offline'}
              </span>
            </div>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
            <button
              onClick={() => setActiveView('3d')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
                activeView === '3d' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              </svg>
              Simulation
            </button>
            <button
              onClick={() => setActiveView('projects')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
                activeView === 'projects' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" />
              </svg>
              Projects
              {state.projects.length > 0 && (
                <span className="bg-cyan-500/30 text-cyan-300 rounded px-1 text-[9px]">{state.projects.length}</span>
              )}
            </button>
          </div>

          {/* Control buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {!state.isRunning ? (
              <button
                onClick={startSimulation}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs transition-all active:scale-95"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
                Start Simulation
              </button>
            ) : (
              <button
                onClick={stopSimulation}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600/80 hover:bg-red-500 text-white font-mono font-bold text-xs transition-all active:scale-95"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="4" y="4" width="16" height="16" />
                </svg>
                Stop
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden" style={{ height: 'calc(100vh - 56px)' }}>
        {activeView === '3d' ? (
          <>
            {/* Left panel — agents */}
            <aside className="w-64 xl:w-72 flex-shrink-0 border-r border-border bg-card/50 flex flex-col p-3 gap-4 overflow-hidden">
              <AgentPanel agents={state.agents} />
            </aside>

            {/* Center — 3D simulation */}
            <div className="flex-1 flex flex-col overflow-hidden p-3 gap-3 min-w-0">
              <div className="flex-1 min-h-0">
                <SimulationViewer
                  agents={state.agents}
                  phase={state.phase}
                  cycleCount={state.cycleCount}
                  projectTitle={state.currentProject?.title ?? null}
                  projectProgress={state.currentProject?.progress ?? 0}
                />
              </div>

              {/* Bottom: Activity log */}
              <div className="h-44 bg-card border border-border rounded-xl p-3 flex-shrink-0 overflow-hidden">
                <ActivityLogPanel logs={state.logs} />
              </div>
            </div>

            {/* Right panel — phase info */}
            <aside className="w-60 xl:w-64 flex-shrink-0 border-l border-border bg-card/50 flex flex-col p-3 gap-3 overflow-hidden">
              <PhasePanel
                phase={state.phase}
                currentProject={state.currentProject}
                completedCount={completedCount}
                cycleCount={state.cycleCount}
              />
            </aside>
          </>
        ) : (
          /* Projects view */
          <div className="flex-1 overflow-hidden p-4">
            <ProjectTable projects={state.projects} />
          </div>
        )}
      </main>
    </div>
  )
}

// --- Phase / Status side panel ---
import type { Project, SimulationPhase } from '@/lib/simulation-types'

const PHASE_INFO: Record<SimulationPhase, { title: string; desc: string; color: string }> = {
  IDLE:            { title: 'System Idle',       desc: 'All agents are on standby. Press Start to begin.',       color: '#64748b' },
  MARKET_RESEARCH: { title: 'Market Research',   desc: 'Market AI is scanning trends and validating ideas.',     color: '#22d3ee' },
  CALLING_MEETING: { title: 'Calling Meeting',   desc: 'All agents are moving to the meeting room.',             color: '#facc15' },
  MEETING:         { title: 'Team Meeting',      desc: 'Agents are discussing the project and assigning roles.', color: '#a78bfa' },
  TASK_ASSIGNMENT: { title: 'Task Assignment',   desc: 'Tasks have been assigned. Agents moving to work areas.', color: '#fb923c' },
  WORKING:         { title: 'Production Phase',  desc: 'All agents actively working on their assigned tasks.',   color: '#4ade80' },
  COMPLETING:      { title: 'Finalizing',        desc: 'Editor AI is wrapping up the final video production.',   color: '#34d399' },
  COMPLETED:       { title: 'Project Completed', desc: 'The e-course has been successfully delivered.',          color: '#86efac' },
}

function PhasePanel({
  phase,
  currentProject,
  completedCount,
  cycleCount,
}: {
  phase: SimulationPhase
  currentProject: Project | null
  completedCount: number
  cycleCount: number
}) {
  const info = PHASE_INFO[phase]
  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto">
      <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest px-1">System Status</div>

      {/* Phase card */}
      <div
        className="rounded-lg border bg-card p-3 flex flex-col gap-2"
        style={{ borderColor: `${info.color}33` }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ backgroundColor: info.color }} />
          <span className="text-xs font-bold font-mono" style={{ color: info.color }}>{info.title}</span>
        </div>
        <p className="text-[11px] font-mono text-muted-foreground leading-relaxed">{info.desc}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Cycles', value: cycleCount || '—', color: '#22d3ee' },
          { label: 'Completed', value: completedCount, color: '#4ade80' },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-lg border border-border bg-card p-3 text-center">
            <div className="text-lg font-bold font-mono" style={{ color }}>{value}</div>
            <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">{label}</div>
          </div>
        ))}
      </div>

      {/* Current project */}
      {currentProject && (
        <div className="rounded-lg border border-cyan-900 bg-cyan-950/20 p-3 flex flex-col gap-2">
          <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">Active Project</div>
          <div className="text-xs font-mono text-foreground font-medium leading-relaxed">{currentProject.title}</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-secondary rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full bg-cyan-400 transition-all duration-500"
                style={{ width: `${currentProject.progress}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-cyan-300">{currentProject.progress}%</span>
          </div>
          {/* Mini timeline */}
          <div className="flex flex-col gap-1 mt-1">
            {Object.entries(currentProject.timeline).map(([key, val]) => (
              <div key={key} className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${val === 'done' ? 'bg-green-400' : 'bg-slate-600'}`} />
                <span className={`text-[10px] font-mono capitalize ${val === 'done' ? 'text-green-400' : 'text-muted-foreground'}`}>
                  {key}
                </span>
                <span className={`ml-auto text-[9px] font-mono ${val === 'done' ? 'text-green-400' : 'text-muted-foreground'}`}>
                  {val === 'done' ? 'Done' : '...'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-auto pt-2 border-t border-border">
        <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2">Agent States</div>
        {[
          { state: 'IDLE', color: '#64748b' },
          { state: 'MOVING', color: '#facc15' },
          { state: 'THINKING', color: '#a78bfa' },
          { state: 'MEETING', color: '#22d3ee' },
          { state: 'WORKING', color: '#4ade80' },
        ].map(({ state, color }) => (
          <div key={state} className="flex items-center gap-2 py-0.5">
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
            <span className="text-[10px] font-mono" style={{ color }}>{state}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
