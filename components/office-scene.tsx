'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Text } from '@react-three/drei'
import * as THREE from 'three'
import type { Agent } from '@/lib/simulation-types'

// --- Floor tiles ---
function OfficFloor() {
  return (
    <group>
      {/* Main floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[24, 18]} />
        <meshStandardMaterial color="#0d1117" roughness={0.9} />
      </mesh>
      {/* Grid lines */}
      <gridHelper args={[24, 24, '#1e3a4a', '#162030']} position={[0, 0, 0]} />
    </group>
  )
}

// --- Meeting room ---
function MeetingRoom() {
  return (
    <group position={[0, 0, 2]}>
      {/* Floor highlight */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[5, 3.5]} />
        <meshStandardMaterial color="#0a1f2e" roughness={1} transparent opacity={0.9} />
      </mesh>
      {/* Table */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[3, 0.08, 1.5]} />
        <meshStandardMaterial color="#1a3a4a" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Table legs */}
      {[[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.7], [1.3, 0.7]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.1, z]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.35, 8]} />
          <meshStandardMaterial color="#0e2233" metalness={0.6} />
        </mesh>
      ))}
      {/* Room border lines */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(5, 0.01, 3.5)]} />
        <lineBasicMaterial color="#22d3ee" transparent opacity={0.3} />
      </lineSegments>
      {/* Label */}
      <Text
        position={[0, 0.5, -1.6]}
        fontSize={0.22}
        color="#22d3ee"
        font="/fonts/Geist-Regular.ttf"
        anchorX="center"
      >
        MEETING ROOM
      </Text>
    </group>
  )
}

// --- Work Desk Area ---
function WorkDesks() {
  const desks = [
    { pos: [-5, 0, 1] as [number, number, number], label: 'MARKET' },
    { pos: [-3, 0, 1] as [number, number, number], label: 'PRODUCT' },
    { pos: [-1, 0, 1] as [number, number, number], label: 'WRITER' },
  ]
  return (
    <group>
      {/* Zone floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3, 0.01, 1]}>
        <planeGeometry args={[6.5, 2.5]} />
        <meshStandardMaterial color="#0b1d0f" transparent opacity={0.7} />
      </mesh>
      <Text position={[-3, 0.1, 2.1]} fontSize={0.2} color="#34d399" font="/fonts/Geist-Regular.ttf" anchorX="center">
        WORK AREA
      </Text>
      {desks.map(({ pos, label }) => (
        <group key={label} position={pos}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[1.2, 0.06, 0.7]} />
            <meshStandardMaterial color="#132a1a" roughness={0.5} metalness={0.2} />
          </mesh>
          {/* Monitor */}
          <mesh position={[0, 0.55, -0.25]} castShadow>
            <boxGeometry args={[0.7, 0.45, 0.04]} />
            <meshStandardMaterial color="#0a1f14" emissive="#001a0a" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// --- Design & Edit Area ---
function CreativeArea() {
  return (
    <group>
      {/* Zone floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.5, 0.01, 0]}>
        <planeGeometry args={[5, 3]} />
        <meshStandardMaterial color="#1a0f0a" transparent opacity={0.7} />
      </mesh>
      <Text position={[4.5, 0.1, 1.2]} fontSize={0.2} color="#f59e0b" font="/fonts/Geist-Regular.ttf" anchorX="center">
        CREATIVE AREA
      </Text>
      {/* Design desk */}
      <group position={[3, 0, -1]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[1.4, 0.06, 0.8]} />
          <meshStandardMaterial color="#2a1a08" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.6, -0.3]} castShadow>
          <boxGeometry args={[0.9, 0.55, 0.04]} />
          <meshStandardMaterial color="#150e05" emissive="#100800" emissiveIntensity={0.8} />
        </mesh>
      </group>
      {/* Editor desk */}
      <group position={[5, 0, -1]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[1.4, 0.06, 0.8]} />
          <meshStandardMaterial color="#0a1520" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.6, -0.3]} castShadow>
          <boxGeometry args={[0.9, 0.55, 0.04]} />
          <meshStandardMaterial color="#050e15" emissive="#001020" emissiveIntensity={0.8} />
        </mesh>
      </group>
      {/* Voice desk */}
      <group position={[5, 0, 1]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[1.2, 0.06, 0.7]} />
          <meshStandardMaterial color="#1a0a0a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.55, -0.25]} castShadow>
          <cylinderGeometry args={[0.15, 0.1, 0.4, 8]} />
          <meshStandardMaterial color="#300a0a" emissive="#200505" emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>
  )
}

// --- Ambient decoration ---
function Decorations() {
  return (
    <group>
      {/* Wall back */}
      <mesh position={[0, 1.5, -8.9]} receiveShadow>
        <planeGeometry args={[24, 4]} />
        <meshStandardMaterial color="#080e14" />
      </mesh>
      {/* Ceiling light strips */}
      {[-4, 0, 4].map((x, i) => (
        <mesh key={i} position={[x, 3.5, 0]}>
          <boxGeometry args={[0.1, 0.05, 16]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.6} transparent opacity={0.7} />
        </mesh>
      ))}
      {/* Company sign */}
      <Text
        position={[0, 2.8, -8.5]}
        fontSize={0.45}
        color="#22d3ee"
        font="/fonts/Geist-Bold.ttf"
        anchorX="center"
      >
        AI COMPANY HQ
      </Text>
    </group>
  )
}

// --- Individual Agent mesh ---
interface AgentMeshProps {
  agent: Agent
}

function AgentMesh({ agent }: AgentMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const ringRef = useRef<THREE.Mesh>(null!)

  const lerpedPos = useRef({ x: agent.position.x, y: agent.position.y, z: agent.position.z })

  useFrame((_, delta) => {
    const speed = 3.5
    lerpedPos.current.x = THREE.MathUtils.lerp(lerpedPos.current.x, agent.targetPosition.x, delta * speed)
    lerpedPos.current.z = THREE.MathUtils.lerp(lerpedPos.current.z, agent.targetPosition.z, delta * speed)

    if (meshRef.current) {
      meshRef.current.position.x = lerpedPos.current.x
      meshRef.current.position.z = lerpedPos.current.z
    }
    if (ringRef.current) {
      ringRef.current.position.x = lerpedPos.current.x
      ringRef.current.position.z = lerpedPos.current.z
      if (agent.state === 'WORKING' || agent.state === 'THINKING') {
        ringRef.current.rotation.y += delta * 2
      }
    }
  })

  const color = useMemo(() => new THREE.Color(agent.color), [agent.color])
  const isActive = agent.state !== 'IDLE'

  return (
    <group>
      {/* Glow ring */}
      <mesh ref={ringRef} position={[agent.targetPosition.x, 0.02, agent.targetPosition.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.28, 0.35, 32]} />
        <meshStandardMaterial
          color={agent.color}
          emissive={agent.color}
          emissiveIntensity={isActive ? 1.2 : 0.3}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Agent body */}
      <mesh ref={meshRef} position={[agent.position.x, 0.38, agent.position.z]} castShadow>
        {/* Body capsule */}
        <capsuleGeometry args={[0.18, 0.32, 8, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isActive ? 0.4 : 0.1}
          roughness={0.3}
          metalness={0.5}
        />
        {/* Status floating label */}
        <Html
          position={[0, 0.55, 0]}
          center
          distanceFactor={8}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div className="flex flex-col items-center gap-0.5" style={{ minWidth: '100px' }}>
            <div
              style={{
                background: 'rgba(5,10,20,0.92)',
                border: `1px solid ${agent.color}55`,
                borderRadius: '4px',
                padding: '2px 7px',
                fontSize: '9px',
                fontFamily: 'Geist, monospace',
                color: agent.color,
                whiteSpace: 'nowrap',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 700,
              }}
            >
              {agent.role}
            </div>
            <div
              style={{
                background: 'rgba(5,10,20,0.85)',
                border: `1px solid ${agent.color}33`,
                borderRadius: '3px',
                padding: '1px 5px',
                fontSize: '8px',
                fontFamily: 'Geist Mono, monospace',
                color: '#aaa',
                whiteSpace: 'nowrap',
              }}
            >
              {agent.state}
            </div>
            {agent.bubbleText && (
              <div
                style={{
                  background: 'rgba(5,10,20,0.95)',
                  border: `1px solid ${agent.color}88`,
                  borderRadius: '5px',
                  padding: '3px 7px',
                  fontSize: '8.5px',
                  fontFamily: 'Geist, sans-serif',
                  color: '#e2e8f0',
                  maxWidth: '140px',
                  textAlign: 'center',
                  lineHeight: '1.3',
                  marginTop: '2px',
                }}
              >
                {agent.bubbleText}
              </div>
            )}
          </div>
        </Html>
      </mesh>
    </group>
  )
}

// --- Main scene ---
interface OfficeSceneProps {
  agents: Agent[]
}

export function OfficeScene({ agents }: OfficeSceneProps) {
  return (
    <>
      <ambientLight intensity={0.4} color="#c8e8ff" />
      <directionalLight position={[5, 10, 5]} intensity={0.8} castShadow color="#d0e8ff" />
      <pointLight position={[0, 4, 2]} intensity={0.6} color="#22d3ee" distance={12} />
      <pointLight position={[-4, 3, 1]} intensity={0.4} color="#34d399" distance={10} />
      <pointLight position={[4, 3, -1]} intensity={0.4} color="#f59e0b" distance={10} />

      <OfficFloor />
      <MeetingRoom />
      <WorkDesks />
      <CreativeArea />
      <Decorations />

      {agents.map(agent => (
        <AgentMesh key={agent.id} agent={agent} />
      ))}
    </>
  )
}
