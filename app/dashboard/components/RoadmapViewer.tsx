'use client'

import React, { useState, useEffect } from 'react'
import { Loader2, LayoutGrid, List } from 'lucide-react'
import RoadmapDisplay from './RoadmapDisplay'
import RoadmapFlowchart from './RoadmapFlowchart'
import NodeDetailPanel from './NodeDetailPanel'

interface RoadmapViewerProps {
  roadmapId: string
  onDelete?: () => void
}

export default function RoadmapViewer({ roadmapId, onDelete }: RoadmapViewerProps) {
  const [roadmap, setRoadmap] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedNode, setSelectedNode] = useState<any>(null)
  const [viewMode, setViewMode] = useState<'auto' | 'flowchart' | 'linear'>('auto')

  useEffect(() => {
    fetchRoadmap()
  }, [roadmapId])

  const fetchRoadmap = async () => {
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}`)
      const data = await response.json()
      if (data.success) {
        setRoadmap(data.data)
      }
    } catch (error) {
      console.error('Error fetching roadmap:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleNodeComplete = async (nodeId: string) => {
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}/node-progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId, completed: true })
      })

      const data = await response.json()
      if (data.success) {
        // Refresh roadmap
        await fetchRoadmap()
        // Close detail panel
        setSelectedNode(null)
      }
    } catch (error) {
      console.error('Error updating node progress:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    )
  }

  if (!roadmap) {
    return (
      <div className="text-center py-12">
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Roadmap not found
        </p>
      </div>
    )
  }

  // Determine which view to show
  const isFlowchart = roadmap.visualizationType === 'flowchart' || 
    (viewMode === 'auto' && roadmap.nodes && roadmap.nodes.length > 0)
  
  const shouldShowFlowchart = viewMode === 'flowchart' || (viewMode === 'auto' && isFlowchart)

  return (
    <div className="space-y-4">
      {/* View Toggle (only show if roadmap has both formats) */}
      {roadmap.nodes && roadmap.nodes.length > 0 && roadmap.levels && roadmap.levels.length > 0 && (
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setViewMode('flowchart')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              shouldShowFlowchart
                ? 'bg-primary text-black font-semibold'
                : 'bg-surface-light dark:bg-surface-dark hover:bg-primary/10'
            }`}
          >
            <LayoutGrid size={18} />
            Flowchart View
          </button>
          <button
            onClick={() => setViewMode('linear')}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              !shouldShowFlowchart
                ? 'bg-primary text-black font-semibold'
                : 'bg-surface-light dark:bg-surface-dark hover:bg-primary/10'
            }`}
          >
            <List size={18} />
            Linear View
          </button>
        </div>
      )}

      {/* Render appropriate view */}
      {shouldShowFlowchart && roadmap.nodes && roadmap.edges ? (
        <div className="h-[800px] bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark">
          <RoadmapFlowchart
            nodes={roadmap.nodes}
            edges={roadmap.edges}
            onNodeClick={setSelectedNode}
            onNodeComplete={handleNodeComplete}
          />
          <NodeDetailPanel
            node={selectedNode}
            isOpen={!!selectedNode}
            onClose={() => setSelectedNode(null)}
            onMarkComplete={handleNodeComplete}
            allNodes={roadmap.nodes}
            roadmapId={roadmapId}
          />
        </div>
      ) : (
        <RoadmapDisplay roadmapId={roadmapId} onDelete={onDelete} />
      )}
    </div>
  )
}
