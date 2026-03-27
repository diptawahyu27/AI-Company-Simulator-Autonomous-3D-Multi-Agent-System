'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { OfficeScene } from './office-scene'
import type { Agent, SimulationPhase } from '@/lib/simulation-types'

const PHASE_LABELS: Record<SimulationPhase, string> = {
  IDLE:            'Awaiting Orders',
  MARKET_RESEARCH: 'Market Research',
  CALLING_MEETING: 'Calling Meeting',
  MEETING:         'Team Meeting',
  TASK_ASSIGNMENT: 'Assigning Tasks',
  WORKING:         'Agents Working',
  COMPLETING:      'Finalizing Project',
  COMPLETED:       'Project Complete',
}

const PHASE_COLORS: Record<SimulationPhase, string> = {
  IDLE:            'text-slate-400',
  MARKET_RESEARCH: 'text-cyan-400',
  CALLING_MEETING: 'text-yellow-400',
  MEETING:         'text-purple-400',
  TASK_ASSIGNMENT: 'text-orange-400',
  WORKING:         'text-green-400',
  COMPLETING:      'text-emerald-400',
  COMPLETED:       'text-green-300',
}

interface SimulationViewerProps {
  agents: Agent[]
  phase: SimulationPhase
  cycleCount: number
  projectTitle?: string | null
  projectProgress?: number
}

export function SimulationViewer({
  agents,
  phase,
  cycleCount,
  projectTitle,
  projectProgress,
}: SimulationViewerProps) {
  const activeCount = agents.filter(a => a.state !== 'IDLE').length

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-border bg-[#080d14]">
      {/* Top HUD */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2">
          <div className={`text-xs font-mono font-bold px-2.5 py-1 rounded bg-black/70 border border-current ${PHASE_COLORS[phase]}`}>
            {PHASE_LABELS[phase]}
          </div>
          {cycleCount > 0 && (
            <div className="text-[10px] font-mono text-slate-400 px-2 py-1 rounded bg-black/60 border border-slate-700">
              Cycle #{cycleCount}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="text-[10px] font-mono text-slate-400 px-2 py-1 rounded bg-black/60 border border-slate-700">
            {activeCount}/{agents.length} active
          </div>
        </div>
      </div>

      {/* Current project progress overlay */}
      {projectTitle && (
        <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none">
          <div className="bg-black/80 border border-cyan-900 rounded-lg px-3 py-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">Current Project</span>
              <span className="text-[10px] font-mono text-cyan-300">{projectProgress ?? 0}%</span>
            </div>
            <div className="text-xs font-mono text-foreground truncate mb-1.5">{projectTitle}</div>
            <div className="w-full bg-slate-800 rounded-full h-1">
              <div
                className="h-1 rounded-full bg-cyan-400 transition-all duration-500"
                style={{ width: `${projectProgress ?? 0}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{
          position: [0, 14, 10],
          fov: 42,
          near: 0.1,
          far: 100,
        }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#080d14' }}
      >
        <Suspense fallback={null}>
          <OfficeScene agents={agents} />
          <OrbitControls
            enablePan
            enableZoom
            enableRotate
            minDistance={6}
            maxDistance={28}
            maxPolarAngle={Math.PI / 2.1}
            target={[0, 0, 0]}
          />
        </Suspense>
      </Canvas>

      {/* Corner watermark */}
      <div className="absolute bottom-3 right-3 z-10 pointer-events-none">
        <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest">Drag to rotate • Scroll to zoom</span>
      </div>
    </div>
  )
}
