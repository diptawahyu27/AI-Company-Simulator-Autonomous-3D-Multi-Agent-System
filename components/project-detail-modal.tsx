'use client'

import { useEffect } from 'react'
import type { Project } from '@/lib/simulation-types'

const TIMELINE_STEPS = [
  { key: 'research' as const,   label: 'Research',   agent: 'Market AI' },
  { key: 'writing' as const,    label: 'Writing',    agent: 'Writer AI' },
  { key: 'design' as const,     label: 'Design',     agent: 'Designer AI' },
  { key: 'voiceover' as const,  label: 'Voiceover',  agent: 'Voice AI' },
  { key: 'editing' as const,    label: 'Editing',    agent: 'Editor AI' },
]

interface ProjectDetailModalProps {
  project: Project
  onClose: () => void
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const completedSteps = TIMELINE_STEPS.filter(s => project.timeline[s.key] === 'done').length

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-card border border-border rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${project.status === 'Completed' ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'}`} />
              <span className={`text-xs font-mono ${project.status === 'Completed' ? 'text-green-400' : 'text-yellow-400'}`}>
                {project.status}
              </span>
              <span className="text-xs font-mono text-muted-foreground">•</span>
              <span className="text-xs font-mono text-muted-foreground">{project.category}</span>
            </div>
            <h2 className="text-lg font-bold font-mono text-foreground leading-tight">{project.title}</h2>
            <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
              <span>Created: {new Date(project.createdAt).toLocaleString()}</span>
              <span>Duration: {project.duration}</span>
              <span>Progress: {project.progress}%</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
            aria-label="Close"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
          {/* Progress bar */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Overall Progress</span>
              <span className="text-xs font-mono text-foreground">{project.progress}%</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-700 ${project.status === 'Completed' ? 'bg-green-400' : 'bg-cyan-400'}`}
                style={{ width: `${project.progress}%` }}
              />
            </div>
          </div>

          {/* Status Timeline */}
          <div>
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">
              Production Timeline — {completedSteps}/{TIMELINE_STEPS.length} phases complete
            </h3>
            <div className="flex flex-col gap-2">
              {TIMELINE_STEPS.map((step, i) => {
                const done = project.timeline[step.key] === 'done'
                const isActive = !done && i === completedSteps
                return (
                  <div key={step.key} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-mono font-bold ${
                      done ? 'bg-green-500/20 text-green-400 border border-green-500' :
                      isActive ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500 animate-pulse' :
                      'bg-secondary text-muted-foreground border border-border'
                    }`}>
                      {done ? '✓' : i + 1}
                    </div>
                    <div className="flex-1 flex items-center justify-between">
                      <span className={`text-sm font-mono font-medium ${done ? 'text-foreground' : isActive ? 'text-cyan-400' : 'text-muted-foreground'}`}>
                        {step.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-muted-foreground">{step.agent}</span>
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          done ? 'bg-green-900/50 text-green-400 border border-green-800' :
                          isActive ? 'bg-cyan-900/50 text-cyan-400 border border-cyan-800' :
                          'bg-secondary text-muted-foreground border border-border'
                        }`}>
                          {done ? 'Done' : isActive ? 'Active' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Modules */}
          <div>
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">
              Course Modules — {project.modules.filter(m => m.status === 'done').length}/{project.modules.length} completed
            </h3>
            <div className="flex flex-col gap-1.5">
              {project.modules.map((mod, i) => (
                <div key={i} className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                  mod.status === 'done' ? 'border-green-900 bg-green-950/30' : 'border-border bg-secondary/30'
                }`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${mod.status === 'done' ? 'bg-green-400' : 'bg-secondary'}`} />
                    <span className={`text-xs font-mono ${mod.status === 'done' ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {mod.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">{mod.duration}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Script preview */}
          <div>
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Script Preview</h3>
            <div className="bg-secondary/50 rounded-lg border border-border p-4">
              <p className="text-sm font-mono text-muted-foreground leading-relaxed">{project.scriptPreview}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
