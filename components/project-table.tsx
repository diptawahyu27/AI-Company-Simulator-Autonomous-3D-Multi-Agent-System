'use client'

import { useState, useMemo } from 'react'
import type { Project } from '@/lib/simulation-types'
import { ProjectDetailModal } from './project-detail-modal'

const CATEGORY_COLORS: Record<string, string> = {
  Business:    'text-cyan-400 bg-cyan-950 border-cyan-800',
  Technology:  'text-purple-400 bg-purple-950 border-purple-800',
  Marketing:   'text-orange-400 bg-orange-950 border-orange-800',
  Design:      'text-yellow-400 bg-yellow-950 border-yellow-800',
  Finance:     'text-green-400 bg-green-950 border-green-800',
  Leadership:  'text-pink-400 bg-pink-950 border-pink-800',
}

type SortKey = 'createdAt' | 'title' | 'progress'
type FilterStatus = 'All' | 'In Progress' | 'Completed'

interface ProjectTableProps {
  projects: Project[]
}

export function ProjectTable({ projects }: ProjectTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [filter, setFilter] = useState<FilterStatus>('All')
  const [selected, setSelected] = useState<Project | null>(null)

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const displayed = useMemo(() => {
    let list = [...projects]
    if (filter !== 'All') list = list.filter(p => p.status === filter)
    list.sort((a, b) => {
      let av: string | number = a[sortKey] as string | number
      let bv: string | number = b[sortKey] as string | number
      if (sortKey === 'createdAt') { av = new Date(av as string).getTime(); bv = new Date(bv as string).getTime() }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [projects, filter, sortKey, sortDir])

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <span className="text-muted-foreground/40 ml-1">&#8597;</span>
    return <span className="text-cyan-400 ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-base font-bold font-mono text-foreground tracking-tight">Project Registry</h2>
          <p className="text-xs text-muted-foreground font-mono">{projects.length} total projects generated</p>
        </div>
        {/* Filter buttons */}
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
          {(['All', 'In Progress', 'Completed'] as FilterStatus[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-all ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-secondary/90 backdrop-blur-sm z-10">
            <tr>
              {[
                { label: 'Project Name', key: 'title' as SortKey },
                { label: 'Category', key: null },
                { label: 'Status', key: null },
                { label: 'Progress', key: 'progress' as SortKey },
                { label: 'Date Created', key: 'createdAt' as SortKey },
                { label: 'Duration', key: null },
              ].map(({ label, key }) => (
                <th
                  key={label}
                  onClick={key ? () => handleSort(key) : undefined}
                  className={`text-left px-4 py-3 text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider border-b border-border ${
                    key ? 'cursor-pointer hover:text-foreground transition-colors select-none' : ''
                  }`}
                >
                  {label}
                  {key && <SortIcon col={key} />}
                </th>
              ))}
              <th className="px-4 py-3 text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider border-b border-border">
                Detail
              </th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12 text-muted-foreground text-sm font-mono">
                  No projects yet. Start the simulation to generate projects.
                </td>
              </tr>
            )}
            {displayed.map((project, idx) => (
              <tr
                key={project.id}
                className={`border-b border-border/50 hover:bg-secondary/40 transition-colors ${
                  idx % 2 === 0 ? '' : 'bg-card/40'
                }`}
              >
                {/* Name */}
                <td className="px-4 py-3">
                  <span className="font-mono text-sm text-foreground font-medium">{project.title}</span>
                </td>
                {/* Category */}
                <td className="px-4 py-3">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded border ${CATEGORY_COLORS[project.category] || 'text-slate-400 bg-slate-900 border-slate-700'}`}>
                    {project.category}
                  </span>
                </td>
                {/* Status */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      project.status === 'Completed' ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'
                    }`} />
                    <span className={`text-xs font-mono ${
                      project.status === 'Completed' ? 'text-green-400' : 'text-yellow-400'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                </td>
                {/* Progress */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 min-w-[90px]">
                    <div className="flex-1 bg-secondary rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-500 ${
                          project.status === 'Completed' ? 'bg-green-400' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground w-8 text-right">{project.progress}%</span>
                  </div>
                </td>
                {/* Date */}
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-muted-foreground">
                    {new Date(project.createdAt).toLocaleDateString('en-US', {
                      month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </td>
                {/* Duration */}
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-muted-foreground">{project.duration}</span>
                </td>
                {/* View button */}
                <td className="px-4 py-3">
                  <button
                    onClick={() => setSelected(project)}
                    className="text-xs font-mono text-cyan-400 hover:text-cyan-300 border border-cyan-800 hover:border-cyan-600 px-2 py-1 rounded transition-all"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <ProjectDetailModal project={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
