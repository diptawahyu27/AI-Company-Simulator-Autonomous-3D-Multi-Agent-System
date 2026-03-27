'use client'

import { useRef, useEffect } from 'react'
import type { ActivityLog } from '@/lib/simulation-types'

const TYPE_STYLES: Record<ActivityLog['type'], { dot: string; text: string; prefix: string }> = {
  info:    { dot: 'bg-cyan-500',   text: 'text-cyan-300',   prefix: 'SYS' },
  success: { dot: 'bg-green-500',  text: 'text-green-300',  prefix: 'OK ' },
  warning: { dot: 'bg-yellow-500', text: 'text-yellow-300', prefix: 'WRN' },
  agent:   { dot: 'bg-purple-500', text: 'text-purple-300', prefix: 'AGT' },
}

interface ActivityLogProps {
  logs: ActivityLog[]
}

export function ActivityLogPanel({ logs }: ActivityLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Activity Log</span>
        <span className="text-[10px] font-mono text-muted-foreground">{logs.length} entries</span>
      </div>
      <div className="flex-1 overflow-y-auto flex flex-col gap-1 font-mono text-[11px]">
        {logs.length === 0 && (
          <div className="text-muted-foreground text-center py-4 text-xs">
            Waiting for simulation to start...
          </div>
        )}
        {[...logs].reverse().map(log => {
          const style = TYPE_STYLES[log.type]
          return (
            <div key={log.id} className="flex items-start gap-2 px-1 py-0.5 hover:bg-secondary/40 rounded transition-colors">
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1 ${style.dot}`} />
              <span className="text-muted-foreground flex-shrink-0 w-8">{style.prefix}</span>
              <span className="text-muted-foreground flex-shrink-0">{log.timestamp}</span>
              <span className={`flex-1 leading-relaxed ${style.text}`}>{log.message}</span>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
