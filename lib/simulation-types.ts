export type AgentState = 'IDLE' | 'MOVING' | 'THINKING' | 'MEETING' | 'WORKING'

export type AgentRole = 'Market AI' | 'Product AI' | 'Writer AI' | 'Designer AI' | 'Voice AI' | 'Editor AI'

export interface AgentPosition {
  x: number
  y: number
  z: number
}

export interface Agent {
  id: string
  role: AgentRole
  state: AgentState
  position: AgentPosition
  targetPosition: AgentPosition
  task: string
  progress: number
  color: string
  bubbleText: string | null
}

export type ProjectStatus = 'In Progress' | 'Completed'

export type ProjectCategory = 'Business' | 'Technology' | 'Marketing' | 'Design' | 'Finance' | 'Leadership'

export interface ProjectModule {
  title: string
  duration: string
  status: 'pending' | 'done'
}

export interface Project {
  id: string
  title: string
  category: ProjectCategory
  status: ProjectStatus
  progress: number
  createdAt: string
  duration: string
  modules: ProjectModule[]
  scriptPreview: string
  timeline: {
    research: 'pending' | 'done'
    writing: 'pending' | 'done'
    design: 'pending' | 'done'
    voiceover: 'pending' | 'done'
    editing: 'pending' | 'done'
  }
}

export interface ActivityLog {
  id: string
  timestamp: string
  message: string
  type: 'info' | 'success' | 'warning' | 'agent'
  agentRole?: AgentRole
}

export type SimulationPhase =
  | 'IDLE'
  | 'MARKET_RESEARCH'
  | 'CALLING_MEETING'
  | 'MEETING'
  | 'TASK_ASSIGNMENT'
  | 'WORKING'
  | 'COMPLETING'
  | 'COMPLETED'

export interface SimulationState {
  phase: SimulationPhase
  agents: Agent[]
  projects: Project[]
  currentProject: Project | null
  logs: ActivityLog[]
  isRunning: boolean
  cycleCount: number
}
