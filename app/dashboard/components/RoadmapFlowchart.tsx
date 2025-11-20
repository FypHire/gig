'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Check, ChevronRight, BookOpen, Code, Video, FileText, ExternalLink } from 'lucide-react'

interface Node {
  id: string
  title: string
  description: string
  type: 'core' | 'optional' | 'tool' | 'subtopic'
  category?: string
  position: { x: number; y: number }
  resources: {
    articles: Array<{ title: string; url: string; description: string }>
    documentation: Array<{ title: string; url: string; description: string }>
    tutorials: Array<{ title: string; url: string; description: string }>
    videos: Array<{ title: string; url: string; description: string; platform: string }>
  }
  practiceProjects: Array<{ title: string; description: string; difficulty: string }>
  interviewQuestions: Array<{ question: string; answer: string }>
  courses: any[]
  completed: boolean
  estimatedHours?: number
  prerequisites: string[]
  relatedNodes: string[]
}

interface Edge {
  id: string
  source: string
  target: string
  type: 'required' | 'optional' | 'related'
  label?: string
}

interface RoadmapFlowchartProps {
  nodes: Node[]
  edges: Edge[]
  onNodeClick: (node: Node) => void
  onNodeComplete: (nodeId: string) => void
}

export default function RoadmapFlowchart({ 
  nodes, 
  edges, 
  onNodeClick, 
  onNodeComplete 
}: RoadmapFlowchartProps) {
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  // Calculate canvas bounds
  const canvasBounds = {
    minX: Math.min(...nodes.map(n => n.position.x)) - 100,
    maxX: Math.max(...nodes.map(n => n.position.x)) + 100,
    minY: Math.min(...nodes.map(n => n.position.y)) - 100,
    maxY: Math.max(...nodes.map(n => n.position.y)) + 100
  }

  const canvasWidth = canvasBounds.maxX - canvasBounds.minX
  const canvasHeight = canvasBounds.maxY - canvasBounds.minY

  // Node styling based on type
  const getNodeStyle = (type: string, completed: boolean) => {
    const baseStyle = 'px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer transition-all duration-200 hover:shadow-lg border-2 relative'
    
    if (completed) {
      return `${baseStyle} bg-green-100 dark:bg-green-900/30 border-green-500 text-green-800 dark:text-green-300`
    }

    switch (type) {
      case 'core':
        return `${baseStyle} bg-yellow-400 dark:bg-yellow-500 border-yellow-600 text-gray-900 hover:bg-yellow-300`
      case 'optional':
        return `${baseStyle} bg-amber-100 dark:bg-amber-900/40 border-amber-400 text-gray-800 dark:text-amber-200 hover:bg-amber-200`
      case 'tool':
        return `${baseStyle} bg-green-400 dark:bg-green-600 border-green-600 text-gray-900 hover:bg-green-300`
      case 'subtopic':
        return `${baseStyle} bg-orange-100 dark:bg-orange-900/40 border-orange-400 text-gray-800 dark:text-orange-200 hover:bg-orange-200`
      default:
        return `${baseStyle} bg-gray-200 dark:bg-gray-700 border-gray-400 text-gray-800 dark:text-gray-200`
    }
  }

  // Edge styling based on type
  const getEdgeStyle = (type: string) => {
    switch (type) {
      case 'required':
        return { stroke: '#3b82f6', strokeWidth: 2, strokeDasharray: 'none' }
      case 'optional':
        return { stroke: '#9ca3af', strokeWidth: 2, strokeDasharray: '5,5' }
      case 'related':
        return { stroke: '#d1d5db', strokeWidth: 1.5, strokeDasharray: '3,3' }
      default:
        return { stroke: '#9ca3af', strokeWidth: 2, strokeDasharray: 'none' }
    }
  }

  // Handle zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    setScale(prev => Math.min(Math.max(prev * delta, 0.3), 2))
  }

  // Handle pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === containerRef.current || (e.target as HTMLElement).tagName === 'svg') {
      setIsDragging(true)
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Center the flowchart on mount
  useEffect(() => {
    if (containerRef.current && nodes.length > 0) {
      const container = containerRef.current
      const centerX = container.clientWidth / 2 - (canvasWidth * scale) / 2
      const centerY = 50 // Start from top with some padding
      setPosition({ x: centerX, y: centerY })
    }
  }, [nodes.length])

  return (
    <div className="relative w-full h-full bg-gray-50 dark:bg-gray-900 rounded-xl overflow-hidden">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={() => setScale(prev => Math.min(prev * 1.2, 2))}
          className="px-3 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow text-sm font-medium"
        >
          Zoom In
        </button>
        <button
          onClick={() => setScale(prev => Math.max(prev * 0.8, 0.3))}
          className="px-3 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow text-sm font-medium"
        >
          Zoom Out
        </button>
        <button
          onClick={() => {
            setScale(1)
            if (containerRef.current) {
              const container = containerRef.current
              const centerX = container.clientWidth / 2 - canvasWidth / 2
              setPosition({ x: centerX, y: 50 })
            }
          }}
          className="px-3 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow text-sm font-medium"
        >
          Reset
        </button>
      </div>

      {/* Legend */}
      <div className="absolute top-4 left-4 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 text-xs">
        <div className="font-semibold mb-2">Legend</div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-400 border-2 border-yellow-600 rounded"></div>
            <span>Core Topic</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-amber-100 dark:bg-amber-900/40 border-2 border-amber-400 rounded"></div>
            <span>Optional</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-400 border-2 border-green-600 rounded"></div>
            <span>Tool</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded"></div>
            <span>Completed</span>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: '0 0',
            width: canvasWidth,
            height: canvasHeight,
            position: 'relative'
          }}
        >
          {/* SVG for edges */}
          <svg
            className="absolute top-0 left-0 pointer-events-none"
            width={canvasWidth}
            height={canvasHeight}
            style={{ overflow: 'visible' }}
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
              </marker>
            </defs>
            {edges.map(edge => {
              const sourceNode = nodes.find(n => n.id === edge.source)
              const targetNode = nodes.find(n => n.id === edge.target)
              
              if (!sourceNode || !targetNode) return null

              const x1 = sourceNode.position.x - canvasBounds.minX
              const y1 = sourceNode.position.y - canvasBounds.minY + 20
              const x2 = targetNode.position.x - canvasBounds.minX
              const y2 = targetNode.position.y - canvasBounds.minY - 20

              const style = getEdgeStyle(edge.type)

              return (
                <line
                  key={edge.id}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  {...style}
                  markerEnd={edge.type === 'required' ? 'url(#arrowhead)' : undefined}
                />
              )
            })}
          </svg>

          {/* Nodes */}
          {nodes.map(node => (
            <div
              key={node.id}
              className="absolute"
              style={{
                left: node.position.x - canvasBounds.minX - 75,
                top: node.position.y - canvasBounds.minY - 20,
                width: 150
              }}
            >
              <div
                className={getNodeStyle(node.type, node.completed)}
                onClick={() => onNodeClick(node)}
              >
                {node.completed && (
                  <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1">
                    <Check size={12} className="text-white" />
                  </div>
                )}
                <div className="text-center">{node.title}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
