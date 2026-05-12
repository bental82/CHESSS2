import { useEffect, useMemo, useRef, useState } from 'react'
import Tree from 'react-d3-tree'
import { tree, toD3, nodeById } from '../lib/tree.js'
import { masteryFor } from '../lib/storage.js'
import { useStore } from '../lib/useStore.js'
import NodeDetail from './NodeDetail.jsx'

const CATEGORY_COLORS = {
  main: '#facc15',
  survival: '#38bdf8',
  rare: '#94a3b8'
}

const MASTERY_RING = {
  mastered: '#22c55e',
  shaky: '#facc15',
  weak: '#ef4444',
  unfamiliar: '#475569'
}

function CustomNode({ nodeDatum, toggleNode, onSelect, selectedId }) {
  const id = nodeDatum.attributes?.id
  const isDecision = nodeDatum.attributes?.decision === 'yes'
  const category = nodeDatum.attributes?.category || 'main'
  const fill = CATEGORY_COLORS[category] || '#facc15'
  const m = id ? masteryFor(id) : { level: 'unfamiliar' }
  const ring = MASTERY_RING[m.level]
  const selected = selectedId === id

  return (
    <g
      onClick={(e) => {
        e.stopPropagation()
        if (id) onSelect(id)
        toggleNode()
      }}
      style={{ cursor: 'pointer' }}
    >
      <circle
        r={isDecision ? 16 : 12}
        fill={fill}
        stroke={selected ? '#ffffff' : ring}
        strokeWidth={selected ? 3 : 2.5}
      />
      {isDecision && (
        <text
          textAnchor="middle"
          dy="4"
          fontSize="12"
          fontWeight="700"
          fill="#0f172a"
        >
          ⚡
        </text>
      )}
      <text
        textAnchor="middle"
        y={isDecision ? 32 : 28}
        fontSize="11"
        fontWeight="600"
        fill="#e2e8f0"
        style={{ pointerEvents: 'none' }}
      >
        {nodeDatum.name}
      </text>
      {nodeDatum.attributes?.whiteResponse && (
        <text
          textAnchor="middle"
          y={isDecision ? 46 : 42}
          fontSize="10"
          fill="#94a3b8"
          style={{ pointerEvents: 'none' }}
        >
          → {nodeDatum.attributes.whiteResponse}
        </text>
      )}
    </g>
  )
}

export default function TreeView({ focusedNodeId, setFocusedNodeId, onDrill, onWJH }) {
  const containerRef = useRef(null)
  const [translate, setTranslate] = useState({ x: 100, y: 80 })
  const [zoom, setZoom] = useState(0.85)
  const data = useMemo(() => toD3(tree), [])
  useStore() // re-render when stats change

  useEffect(() => {
    if (containerRef.current) {
      const { width } = containerRef.current.getBoundingClientRect()
      setTranslate({ x: width / 2, y: 80 })
    }
  }, [])

  const selectedNode = focusedNodeId ? nodeById[focusedNodeId] : null
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  if (isMobile) {
    return <MobileTree onSelect={setFocusedNodeId} selectedId={focusedNodeId} onDrill={onDrill} onWJH={onWJH} />
  }

  return (
    <div className="relative flex h-[calc(100vh-3.25rem)] flex-col md:flex-row">
      <div ref={containerRef} className="relative flex-1 overflow-hidden bg-ink-900">
        <div className="absolute left-3 top-3 z-10 flex flex-col gap-2">
          <Legend />
        </div>
        <Tree
          data={data}
          orientation="vertical"
          translate={translate}
          zoom={zoom}
          zoomable
          collapsible
          initialDepth={2}
          separation={{ siblings: 1.5, nonSiblings: 1.8 }}
          nodeSize={{ x: 180, y: 90 }}
          renderCustomNodeElement={(rd3tProps) => (
            <CustomNode
              {...rd3tProps}
              onSelect={setFocusedNodeId}
              selectedId={focusedNodeId}
            />
          )}
          pathFunc="step"
        />
      </div>
      <aside className="w-full overflow-y-auto border-t border-ink-700 md:w-[420px] md:border-l md:border-t-0">
        {selectedNode ? (
          <NodeDetail node={selectedNode} onDrill={onDrill} onWJH={onWJH} />
        ) : (
          <div className="p-6 text-sm text-ink-300">
            <h2 className="mb-2 text-lg font-semibold text-ink-100">Welcome</h2>
            <p className="mb-4">
              Click any node in the tree to see White's response, the plan, and drill options.
            </p>
            <p className="mb-2">
              <span className="badge-decision">⚡ Decision Point</span> markers show where Black's choice branches the game into multiple lines you need to recognize.
            </p>
            <ul className="mt-4 list-disc pl-5 text-ink-400">
              <li><span className="inline-block h-3 w-3 rounded-full bg-accent align-middle"></span> Main weapon lines (Scotch)</li>
              <li><span className="inline-block h-3 w-3 rounded-full bg-sky-400 align-middle"></span> Survival lines (anti-systems)</li>
              <li><span className="inline-block h-3 w-3 rounded-full bg-ink-400 align-middle"></span> Rare / sidelines</li>
            </ul>
          </div>
        )}
      </aside>
    </div>
  )
}

function Legend() {
  return (
    <div className="rounded-md border border-ink-700 bg-ink-800/90 p-2 text-xs text-ink-200 shadow-lg">
      <div className="mb-1 font-semibold text-ink-100">Legend</div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-accent"></span> Main</div>
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-sky-400"></span> Survival</div>
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-ink-400"></span> Rare</div>
        <div className="flex items-center gap-2"><span>⚡</span> Decision point</div>
        <div className="mt-1 border-t border-ink-700 pt-1 text-ink-300">Ring = mastery</div>
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-accent-good"></span> Mastered</div>
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-accent"></span> Shaky</div>
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-accent-bad"></span> Weak</div>
      </div>
    </div>
  )
}

// Linear fallback for mobile
function MobileTree({ onSelect, selectedId, onDrill, onWJH }) {
  const [openId, setOpenId] = useState(null)
  function renderNode(node, depth) {
    const isOpen = openId === node.id || (node.children || []).some((c) => isAncestorOpen(c, openId))
    const m = masteryFor(node.id)
    return (
      <div key={node.id}>
        <button
          onClick={() => {
            onSelect(node.id)
            setOpenId(openId === node.id ? null : node.id)
          }}
          className={
            'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors ' +
            (selectedId === node.id ? 'bg-ink-700' : 'hover:bg-ink-800')
          }
          style={{ paddingLeft: 8 + depth * 14 }}
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{
              background: CATEGORY_COLORS[node.category] || '#facc15',
              boxShadow: `0 0 0 2px ${MASTERY_RING[m.level]}`
            }}
          />
          <span className="flex-1 truncate">
            {node.blackMove ? `…${node.blackMove}` : `1.${node.whiteMove}`}
            {node.openingName && <span className="ml-1 text-xs text-ink-300">({node.openingName})</span>}
          </span>
          {node.whiteMove && node.blackMove && (
            <span className="ml-1 text-xs text-ink-300">→ {node.whiteMove}</span>
          )}
          {node.isDecisionPoint && <span className="badge-decision">⚡</span>}
        </button>
        {isOpen && (node.children || []).map((c) => renderNode(c, depth + 1))}
      </div>
    )
  }
  const selectedNode = selectedId ? nodeById[selectedId] : null
  return (
    <div className="flex h-[calc(100vh-3.25rem)] flex-col">
      <div className="overflow-y-auto border-b border-ink-700 p-2" style={{ maxHeight: '45vh' }}>
        {renderNode(tree, 0)}
      </div>
      <div className="flex-1 overflow-y-auto">
        {selectedNode ? (
          <NodeDetail node={selectedNode} onDrill={onDrill} onWJH={onWJH} />
        ) : (
          <div className="p-4 text-sm text-ink-300">Tap a node to see details.</div>
        )}
      </div>
    </div>
  )
}

function isAncestorOpen(node, openId) {
  if (!openId) return false
  if (node.id === openId) return true
  return (node.children || []).some((c) => isAncestorOpen(c, openId))
}
