'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Check, ChevronRight, BookOpen, Code, Video, FileText, ExternalLink, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'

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
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null)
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
  const getNodeStyle = (type: string, completed: boolean, nodeId: string) => {
    const isHovered = hoveredNode === nodeId
    const baseStyle = 'px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer transition-all duration-300 ease-out border-2 relative transform-gpu'
    const hoverStyle = isHovered ? 'scale-110 shadow-2xl z-50 ring-4 ring-opacity-50' : 'hover:scale-105 hover:shadow-xl'
    
    if (completed) {
      const glowStyle = isHovered ? 'ring-green-400' : ''
      return `${baseStyle} ${hoverStyle} ${glowStyle} bg-green-100 dark:bg-green-900/30 border-green-500 text-green-800 dark:text-green-300`
    }

    const glowColors = {
      core: isHovered ? 'ring-yellow-400' : '',
      optional: isHovered ? 'ring-amber-400' : '',
      tool: isHovered ? 'ring-green-400' : '',
      subtopic: isHovered ? 'ring-orange-400' : ''
    }
    
    switch (type) {
      case 'core':
        return `${baseStyle} ${hoverStyle} ${glowColors.core} bg-yellow-400 dark:bg-yellow-500 border-yellow-600 text-gray-900 hover:bg-yellow-300 dark:hover:bg-yellow-600`
      case 'optional':
        return `${baseStyle} ${hoverStyle} ${glowColors.optional} bg-amber-100 dark:bg-amber-900/40 border-amber-400 text-gray-800 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900/60`
      case 'tool':
        return `${baseStyle} ${hoverStyle} ${glowColors.tool} bg-green-400 dark:bg-green-600 border-green-600 text-gray-900 hover:bg-green-300 dark:hover:bg-green-500`
      case 'subtopic':
        return `${baseStyle} ${hoverStyle} ${glowColors.subtopic} bg-orange-100 dark:bg-orange-900/40 border-orange-400 text-gray-800 dark:text-orange-200 hover:bg-orange-200 dark:hover:bg-orange-900/60`
      default:
        return `${baseStyle} ${hoverStyle} bg-gray-200 dark:bg-gray-700 border-gray-400 text-gray-800 dark:text-gray-200`
    }
  }

  // Edge styling based on type
  const getEdgeStyle = (type: string, edgeId: string) => {
    const isHovered = hoveredEdge === edgeId
    const baseOpacity = isHovered ? 1 : 0.6
    const baseWidth = isHovered ? 3 : 2
    
    switch (type) {
      case 'required':
        return { 
          stroke: '#3b82f6', 
          strokeWidth: baseWidth, 
          strokeDasharray: 'none',
          opacity: baseOpacity,
          transition: 'all 0.3s ease-out',
          filter: isHovered ? 'drop-shadow(0 0 4px rgba(59, 130, 246, 0.6))' : 'none'
        }
      case 'optional':
        return { 
          stroke: '#9ca3af', 
          strokeWidth: baseWidth, 
          strokeDasharray: '5,5',
          opacity: baseOpacity,
          transition: 'all 0.3s ease-out'
        }
      case 'related':
        return { 
          stroke: '#d1d5db', 
          strokeWidth: isHovered ? 2 : 1.5, 
          strokeDasharray: '3,3',
          opacity: baseOpacity,
          transition: 'all 0.3s ease-out'
        }
      default:
        return { 
          stroke: '#9ca3af', 
          strokeWidth: baseWidth, 
          strokeDasharray: 'none',
          opacity: baseOpacity
        }
    }
  }

  // Handle zoom with smooth animation
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.95 : 1.05
    setScale(prev => {
      const newScale = Math.min(Math.max(prev * delta, 0.3), 2)
      return newScale
    })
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
    <div className="relative w-full h-full bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 dark:from-gray-900 dark:via-blue-950/20 dark:to-purple-950/20 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-inner">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl shadow-lg p-2 border border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setScale(prev => Math.min(prev * 1.2, 2))}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow-md hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95 text-sm font-medium flex items-center gap-2"
          title="Zoom In"
        >
          <ZoomIn size={16} />
          <span>Zoom In</span>
        </button>
        <button
          onClick={() => setScale(prev => Math.max(prev * 0.8, 0.3))}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow-md hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95 text-sm font-medium flex items-center gap-2"
          title="Zoom Out"
        >
          <ZoomOut size={16} />
          <span>Zoom Out</span>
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
          className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-lg shadow-md hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95 text-sm font-medium flex items-center gap-2"
          title="Reset View"
        >
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
        <div className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center">
          {Math.round(scale * 100)}%
        </div>
      </div>

      {/* Legend */}
      <div className="absolute top-4 left-4 z-10 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-xl shadow-lg p-4 text-xs border border-gray-200 dark:border-gray-700">
        <div className="font-bold mb-3 text-sm text-gray-800 dark:text-gray-200">Legend</div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 p-1 rounded transition-colors duration-200">
            <div className="w-5 h-5 bg-yellow-400 border-2 border-yellow-600 rounded shadow-sm"></div>
            <span className="font-medium">Core Topic</span>
          </div>
          <div className="flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 p-1 rounded transition-colors duration-200">
            <div className="w-5 h-5 bg-amber-100 dark:bg-amber-900/40 border-2 border-amber-400 rounded shadow-sm"></div>
            <span className="font-medium">Optional</span>
          </div>
          <div className="flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 p-1 rounded transition-colors duration-200">
            <div className="w-5 h-5 bg-green-400 border-2 border-green-600 rounded shadow-sm"></div>
            <span className="font-medium">Tool</span>
          </div>
          <div className="flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 p-1 rounded transition-colors duration-200">
            <div className="w-5 h-5 bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded shadow-sm"></div>
            <span className="font-medium">Completed</span>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing transition-cursor duration-200"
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
            position: 'relative',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out'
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
                markerWidth="12"
                markerHeight="12"
                refX="10"
                refY="3.5"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <polygon 
                  points="0 0, 12 3.5, 0 7" 
                  fill="#3b82f6" 
                  stroke="#2563eb"
                  strokeWidth="0.5"
                  className="transition-all duration-300"
                />
              </marker>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            {edges.map(edge => {
              const sourceNode = nodes.find(n => n.id === edge.source)
              const targetNode = nodes.find(n => n.id === edge.target)
              
              if (!sourceNode || !targetNode) return null

              const x1 = sourceNode.position.x - canvasBounds.minX
              const y1 = sourceNode.position.y - canvasBounds.minY + 20
              const x2 = targetNode.position.x - canvasBounds.minX
              const y2 = targetNode.position.y - canvasBounds.minY - 20

              const style = getEdgeStyle(edge.type, edge.id)

              return (
                <line
                  key={edge.id}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  {...style}
                  markerEnd={edge.type === 'required' ? 'url(#arrowhead)' : undefined}
                  onMouseEnter={() => setHoveredEdge(edge.id)}
                  onMouseLeave={() => setHoveredEdge(null)}
                  className="cursor-pointer"
                />
              )
            })}
          </svg>

          {/* Nodes */}
          {nodes.map(node => (
            <div
              key={node.id}
              className="absolute transition-all duration-300 ease-out"
              style={{
                left: node.position.x - canvasBounds.minX - 75,
                top: node.position.y - canvasBounds.minY - 20,
                width: 150
              }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
            >
              <div
                className={getNodeStyle(node.type, node.completed, node.id)}
                onClick={() => onNodeClick(node)}
              >
                {node.completed && (
                  <div className="absolute -top-2 -right-2 bg-gradient-to-br from-green-500 to-green-600 rounded-full p-1.5 shadow-lg animate-pulse ring-2 ring-green-300 dark:ring-green-700">
                    <Check size={14} className="text-white" />
                  </div>
                )}
                <div className="text-center font-medium leading-tight select-none">{node.title}</div>
                {hoveredNode === node.id && node.description && (
                  <div 
                    className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-64 p-3 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-lg shadow-xl z-50 pointer-events-none transition-all duration-200 ease-out animate-in fade-in slide-in-from-top-2"
                  >
                    <div className="font-semibold mb-1">{node.title}</div>
                    <div className="text-gray-300 dark:text-gray-600">{node.description.substring(0, 100)}...</div>
                    {node.estimatedHours && (
                      <div className="mt-2 pt-2 border-t border-gray-700 dark:border-gray-300 text-gray-400 dark:text-gray-500">
                        ⏱️ {node.estimatedHours} hours
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
