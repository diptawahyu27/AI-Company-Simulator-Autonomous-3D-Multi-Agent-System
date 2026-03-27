'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import type {
  Agent,
  AgentRole,
  SimulationState,
  SimulationPhase,
  Project,
  ActivityLog,
  ProjectCategory,
} from './simulation-types'

// --- Static office zone positions ---
const POSITIONS = {
  idle: [
    { x: -6, y: 0, z: -5 },
    { x: -4, y: 0, z: -5 },
    { x: -2, y: 0, z: -5 },
    { x: 0,  y: 0, z: -5 },
    { x: 2,  y: 0, z: -5 },
    { x: 4,  y: 0, z: -5 },
  ],
  meeting: [
    { x: -1.5, y: 0, z: 2 },
    { x: -0.5, y: 0, z: 2.5 },
    { x:  0.5, y: 0, z: 2.5 },
    { x:  1.5, y: 0, z: 2 },
    { x:  0.5, y: 0, z: 1.5 },
    { x: -0.5, y: 0, z: 1.5 },
  ],
  work: [
    { x: -5, y: 0, z: 1 },  // Market
    { x: -3, y: 0, z: 1 },  // Product
    { x: -1, y: 0, z: 1 },  // Writer
    { x:  3, y: 0, z: -1 }, // Designer
    { x:  5, y: 0, z: -1 }, // Voice
    { x:  5, y: 0, z:  1 }, // Editor
  ],
}

const AGENT_COLORS: Record<AgentRole, string> = {
  'Market AI':   '#22d3ee',
  'Product AI':  '#a78bfa',
  'Writer AI':   '#34d399',
  'Designer AI': '#f59e0b',
  'Voice AI':    '#f87171',
  'Editor AI':   '#60a5fa',
}

const AGENT_ROLES: AgentRole[] = [
  'Market AI', 'Product AI', 'Writer AI', 'Designer AI', 'Voice AI', 'Editor AI'
]

const COURSE_IDEAS = [
  { title: 'AI Tools for Small Business', category: 'Business' as ProjectCategory },
  { title: 'ChatGPT Mastery for Entrepreneurs', category: 'Technology' as ProjectCategory },
  { title: 'Digital Marketing with AI', category: 'Marketing' as ProjectCategory },
  { title: 'UI/UX Design Fundamentals', category: 'Design' as ProjectCategory },
  { title: 'Financial Planning with AI Tools', category: 'Finance' as ProjectCategory },
  { title: 'AI Leadership for Modern Teams', category: 'Leadership' as ProjectCategory },
  { title: 'Prompt Engineering Masterclass', category: 'Technology' as ProjectCategory },
  { title: 'E-Commerce Automation with AI', category: 'Business' as ProjectCategory },
]

const MEETING_DIALOGUES = [
  (title: string) => `I found a trending topic: "${title}". Market looks great!`,
  () => 'Agreed. Let me define the course structure and modules.',
  () => 'I can write the full script in 3 modules. Let\'s do it.',
  () => 'I\'ll design the slides and visual assets.',
  () => 'I\'ll record the narration for all modules.',
  () => 'I\'ll edit and produce the final video. Let\'s ship it!',
]

const WORK_TASKS: Record<AgentRole, string[]> = {
  'Market AI':   ['Analyzing trends', 'Researching audience', 'Validating idea'],
  'Product AI':  ['Defining structure', 'Creating roadmap', 'Setting milestones'],
  'Writer AI':   ['Writing intro script', 'Drafting module 2', 'Finalizing script'],
  'Designer AI': ['Creating slide deck', 'Designing assets', 'Exporting visuals'],
  'Voice AI':    ['Recording narration', 'Processing audio', 'Mixing soundtrack'],
  'Editor AI':   ['Editing footage', 'Adding captions', 'Rendering final cut'],
}

function createInitialAgents(): Agent[] {
  return AGENT_ROLES.map((role, i) => ({
    id: `agent-${i}`,
    role,
    state: 'IDLE',
    position: { ...POSITIONS.idle[i] },
    targetPosition: { ...POSITIONS.idle[i] },
    task: 'Waiting...',
    progress: 0,
    color: AGENT_COLORS[role],
    bubbleText: null,
  }))
}

function createProject(idea: { title: string; category: ProjectCategory }, startTime: number): Project {
  const modules = [
    { title: 'Module 1: Introduction & Overview', duration: '12 min', status: 'pending' as const },
    { title: 'Module 2: Core Concepts Deep Dive', duration: '18 min', status: 'pending' as const },
    { title: 'Module 3: Practical Applications', duration: '22 min', status: 'pending' as const },
    { title: 'Module 4: Advanced Strategies', duration: '15 min', status: 'pending' as const },
    { title: 'Module 5: Final Project & Assessment', duration: '10 min', status: 'pending' as const },
  ]
  return {
    id: `proj-${startTime}`,
    title: idea.title,
    category: idea.category,
    status: 'In Progress',
    progress: 0,
    createdAt: new Date().toISOString(),
    duration: '0m',
    modules,
    scriptPreview: `Welcome to "${idea.title}". In this course, you will master the fundamentals and advanced strategies needed to succeed. Our AI-powered curriculum is tailored for professionals looking to upskill quickly with hands-on, practical content curated by expert AI agents.`,
    timeline: { research: 'pending', writing: 'pending', design: 'pending', voiceover: 'pending', editing: 'pending' },
  }
}

function logEntry(message: string, type: ActivityLog['type'] = 'info', agentRole?: AgentRole): ActivityLog {
  return {
    id: `log-${Date.now()}-${Math.random()}`,
    timestamp: new Date().toLocaleTimeString(),
    message,
    type,
    agentRole,
  }
}

const initialState: SimulationState = {
  phase: 'IDLE',
  agents: createInitialAgents(),
  projects: [],
  currentProject: null,
  logs: [],
  isRunning: false,
  cycleCount: 0,
}

export function useSimulation() {
  const [state, setState] = useState<SimulationState>(initialState)
  const phaseTimerRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)
  const ideaIndexRef = useRef<number>(0)
  const dialogueIndexRef = useRef<number>(0)
  const dialogueTimerRef = useRef<NodeJS.Timeout | null>(null)
  const workProgressRef = useRef<NodeJS.Timeout | null>(null)

  const clearTimers = useCallback(() => {
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current)
    if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current)
    if (workProgressRef.current) clearInterval(workProgressRef.current)
  }, [])

  const addLog = useCallback((message: string, type: ActivityLog['type'] = 'info', agentRole?: AgentRole) => {
    setState(prev => ({
      ...prev,
      logs: [logEntry(message, type, agentRole), ...prev.logs].slice(0, 80),
    }))
  }, [])

  const moveAgentsToMeeting = useCallback(() => {
    setState(prev => ({
      ...prev,
      agents: prev.agents.map((a, i) => ({
        ...a,
        state: 'MOVING',
        targetPosition: { ...POSITIONS.meeting[i] },
        task: 'Going to meeting room...',
        bubbleText: null,
      })),
    }))
  }, [])

  const moveAgentsToWork = useCallback(() => {
    setState(prev => ({
      ...prev,
      agents: prev.agents.map((a, i) => ({
        ...a,
        state: 'MOVING',
        targetPosition: { ...POSITIONS.work[i] },
        task: 'Moving to work area...',
        bubbleText: null,
      })),
    }))
  }, [])

  const moveAgentsToIdle = useCallback(() => {
    setState(prev => ({
      ...prev,
      agents: prev.agents.map((a, i) => ({
        ...a,
        state: 'IDLE',
        targetPosition: { ...POSITIONS.idle[i] },
        task: 'Waiting...',
        progress: 0,
        bubbleText: null,
      })),
    }))
  }, [])

  const runDialogues = useCallback((projectTitle: string, onDone: () => void) => {
    dialogueIndexRef.current = 0
    const runNext = () => {
      const idx = dialogueIndexRef.current
      if (idx >= MEETING_DIALOGUES.length) { onDone(); return }
      const text = MEETING_DIALOGUES[idx](projectTitle)
      const role = AGENT_ROLES[idx]
      setState(prev => ({
        ...prev,
        agents: prev.agents.map((a, i) => ({
          ...a,
          state: 'MEETING',
          bubbleText: i === idx ? text : i < idx ? null : a.bubbleText,
        })),
      }))
      addLog(`${role}: "${text}"`, 'agent', role)
      dialogueIndexRef.current++
      dialogueTimerRef.current = setTimeout(runNext, 2200)
    }
    runNext()
  }, [addLog])

  const startWorkPhase = useCallback((project: Project) => {
    const workTasks = AGENT_ROLES.map(r => WORK_TASKS[r])
    let taskStep = 0
    const totalSteps = 30

    workProgressRef.current = setInterval(() => {
      setState(prev => {
        const p = prev.currentProject
        if (!p) return prev
        const newProgress = Math.min(100, Math.round((taskStep / totalSteps) * 100))
        const phaseProgress = taskStep / totalSteps

        const timeline = { ...p.timeline }
        if (phaseProgress >= 0.2) timeline.research = 'done'
        if (phaseProgress >= 0.4) timeline.writing = 'done'
        if (phaseProgress >= 0.6) timeline.design = 'done'
        if (phaseProgress >= 0.8) timeline.voiceover = 'done'
        if (phaseProgress >= 1.0) timeline.editing = 'done'

        const updatedModules = p.modules.map((m, i) => ({
          ...m,
          status: i < Math.floor(phaseProgress * p.modules.length) ? 'done' : 'pending',
        })) as typeof p.modules

        const updatedProject = { ...p, progress: newProgress, timeline, modules: updatedModules }

        const updatedAgents = prev.agents.map((a, i) => {
          const taskIdx = Math.min(Math.floor(phaseProgress * 3), 2)
          return {
            ...a,
            state: 'WORKING' as const,
            task: workTasks[i][taskIdx] || workTasks[i][2],
            progress: newProgress,
            bubbleText: null,
          }
        })

        return { ...prev, currentProject: updatedProject, agents: updatedAgents }
      })

      taskStep++
      if (taskStep % 5 === 0) {
        const roleIdx = Math.floor(Math.random() * 6)
        const taskArr = WORK_TASKS[AGENT_ROLES[roleIdx]]
        const taskIdx = Math.min(Math.floor((taskStep / totalSteps) * 3), 2)
        addLog(`${AGENT_ROLES[roleIdx]}: ${taskArr[taskIdx]}`, 'agent', AGENT_ROLES[roleIdx])
      }

      if (taskStep >= totalSteps) {
        clearInterval(workProgressRef.current!)
        setState(prev => {
          if (!prev.currentProject) return prev
          const durationMs = Date.now() - startTimeRef.current
          const durationMin = Math.max(1, Math.round(durationMs / 1000 / 60))
          const completed: Project = {
            ...prev.currentProject,
            status: 'Completed',
            progress: 100,
            duration: `${durationMin}m`,
            timeline: { research: 'done', writing: 'done', design: 'done', voiceover: 'done', editing: 'done' },
            modules: prev.currentProject.modules.map(m => ({ ...m, status: 'done' })),
          }
          return {
            ...prev,
            phase: 'COMPLETING',
            currentProject: completed,
            projects: prev.projects.map(p => p.id === completed.id ? completed : p),
          }
        })
        phaseTimerRef.current = setTimeout(() => runNextCycle(), 3000)
      }
    }, 600)
  }, [addLog])

  const runNextCycle = useCallback(() => {
    clearTimers()
    ideaIndexRef.current = (ideaIndexRef.current + 1) % COURSE_IDEAS.length
    startTimeRef.current = Date.now()
    const idea = COURSE_IDEAS[ideaIndexRef.current]

    addLog(`Market AI found a trending topic: "${idea.title}"`, 'info', 'Market AI')

    setState(prev => ({
      ...prev,
      phase: 'MARKET_RESEARCH',
      cycleCount: prev.cycleCount + 1,
      agents: prev.agents.map((a, i) => ({
        ...a,
        state: i === 0 ? 'THINKING' : 'IDLE',
        task: i === 0 ? 'Analyzing market trends...' : 'Waiting...',
        bubbleText: i === 0 ? 'Analyzing trends...' : null,
        targetPosition: { ...POSITIONS.idle[i] },
        progress: 0,
      })),
    }))

    phaseTimerRef.current = setTimeout(() => {
      addLog('All agents summoned to the meeting room!', 'info')
      setState(prev => ({ ...prev, phase: 'CALLING_MEETING' }))
      moveAgentsToMeeting()

      phaseTimerRef.current = setTimeout(() => {
        const newProject = createProject(idea, startTimeRef.current)
        setState(prev => ({
          ...prev,
          phase: 'MEETING',
          currentProject: newProject,
          projects: [newProject, ...prev.projects],
        }))
        addLog('Meeting started — project idea discussion in progress', 'info')
        runDialogues(idea.title, () => {
          addLog(`Product AI decided: "Create ${idea.title}"`, 'success', 'Product AI')
          addLog('Tasks assigned to all AI agents', 'success')
          setState(prev => ({ ...prev, phase: 'TASK_ASSIGNMENT' }))
          moveAgentsToWork()
          phaseTimerRef.current = setTimeout(() => {
            addLog('All agents begin working on their tasks', 'info')
            setState(prev => ({ ...prev, phase: 'WORKING' }))
            setState(prev => {
              if (!prev.currentProject) return prev
              startWorkPhase(prev.currentProject)
              return prev
            })
          }, 2000)
        })
      }, 2500)
    }, 2500)
  }, [clearTimers, addLog, moveAgentsToMeeting, moveAgentsToWork, runDialogues, startWorkPhase])

  const startSimulation = useCallback(() => {
    clearTimers()
    startTimeRef.current = Date.now()
    ideaIndexRef.current = 0
    const idea = COURSE_IDEAS[0]

    setState(prev => ({
      ...prev,
      isRunning: true,
      phase: 'MARKET_RESEARCH',
      cycleCount: 1,
      logs: [logEntry('Simulation started. Agents are online.', 'success')],
      agents: createInitialAgents().map((a, i) => ({
        ...a,
        state: i === 0 ? 'THINKING' : 'IDLE',
        task: i === 0 ? 'Analyzing market trends...' : 'Waiting...',
        bubbleText: i === 0 ? 'Analyzing...' : null,
      })),
    }))

    addLog(`Market AI scanning trending topics...`, 'agent', 'Market AI')

    phaseTimerRef.current = setTimeout(() => {
      addLog(`Market AI found a trending topic: "${idea.title}"`, 'info', 'Market AI')
      addLog('Calling all agents to the meeting room!', 'info')
      setState(prev => ({ ...prev, phase: 'CALLING_MEETING' }))
      moveAgentsToMeeting()

      phaseTimerRef.current = setTimeout(() => {
        const newProject = createProject(idea, startTimeRef.current)
        setState(prev => ({
          ...prev,
          phase: 'MEETING',
          currentProject: newProject,
          projects: [newProject, ...prev.projects],
        }))
        addLog('Meeting started — discussing course idea', 'info')
        runDialogues(idea.title, () => {
          addLog(`Project decided: "${idea.title}"`, 'success', 'Product AI')
          addLog('Tasks assigned to all agents. Work begins!', 'success')
          setState(prev => ({ ...prev, phase: 'TASK_ASSIGNMENT' }))
          moveAgentsToWork()
          phaseTimerRef.current = setTimeout(() => {
            setState(prev => ({ ...prev, phase: 'WORKING' }))
            addLog('Agents working on their tasks...', 'info')
            setState(prev => {
              if (!prev.currentProject) return prev
              startWorkPhase(prev.currentProject)
              return prev
            })
          }, 2000)
        })
      }, 2500)
    }, 3000)
  }, [clearTimers, addLog, moveAgentsToMeeting, moveAgentsToWork, runDialogues, startWorkPhase])

  const stopSimulation = useCallback(() => {
    clearTimers()
    setState(prev => ({
      ...prev,
      isRunning: false,
      phase: 'IDLE',
      currentProject: null,
      agents: createInitialAgents(),
    }))
    addLog('Simulation stopped by user.', 'warning')
  }, [clearTimers, addLog])

  // Auto-complete: log when a project completes
  useEffect(() => {
    if (state.phase === 'COMPLETING' && state.currentProject?.status === 'Completed') {
      addLog(`PROJECT COMPLETED: "${state.currentProject.title}"`, 'success')
      phaseTimerRef.current = setTimeout(() => {
        moveAgentsToIdle()
        setState(prev => ({ ...prev, phase: 'IDLE', currentProject: null }))
        phaseTimerRef.current = setTimeout(() => {
          if (state.isRunning) runNextCycle()
        }, 3000)
      }, 2000)
    }
  }, [state.phase])

  return { state, startSimulation, stopSimulation }
}
