import { useMemo } from 'react'
import { tree, allNodes } from '../lib/tree.js'
import { masteryFor } from '../lib/storage.js'
import { useStore } from '../lib/useStore.js'

const COLOR = {
  mastered: 'bg-accent-good',
  shaky: 'bg-accent',
  weak: 'bg-accent-bad',
  unfamiliar: 'bg-ink-600'
}

function flattenForHeatmap(node, depth = 0, acc = []) {
  acc.push({ node, depth })
  for (const c of node.children || []) flattenForHeatmap(c, depth + 1, acc)
  return acc
}

export default function Dashboard({ onJump }) {
  const state = useStore()
  const rows = useMemo(() => flattenForHeatmap(tree), [])

  const totals = useMemo(() => {
    const t = { mastered: 0, shaky: 0, weak: 0, unfamiliar: 0 }
    for (const n of allNodes) t[masteryFor(n.id).level] += 1
    return t
  }, [state])

  const total = allNodes.length
  const masteredPct = Math.round((totals.mastered / total) * 100)

  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <Stat label="Mastered" value={totals.mastered} color="text-accent-good" />
        <Stat label="Shaky" value={totals.shaky} color="text-accent" />
        <Stat label="Weak" value={totals.weak} color="text-accent-bad" />
        <Stat label="Streak" value={`${state.streak.count} day${state.streak.count === 1 ? '' : 's'}`} color="text-ink-100" />
      </div>

      <div className="card mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Overall mastery</div>
            <div className="text-xs text-ink-400">{totals.mastered}/{total} nodes mastered</div>
          </div>
          <div className="text-2xl font-bold text-accent-good">{masteredPct}%</div>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ink-700">
          <div className="h-full bg-accent-good transition-all" style={{ width: `${masteredPct}%` }} />
        </div>
      </div>

      <div className="card">
        <div className="mb-2 text-sm font-semibold">Tree heatmap</div>
        <div className="text-xs text-ink-400 mb-3">Click any row to jump back to the tree.</div>
        <div className="space-y-0.5">
          {rows.map(({ node, depth }) => {
            const m = masteryFor(node.id)
            const s = state.nodeStats[node.id]
            return (
              <button
                key={node.id}
                onClick={() => onJump(node.id)}
                className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm hover:bg-ink-700/50"
                style={{ paddingLeft: 8 + depth * 12 }}
              >
                <span className={`h-3 w-3 shrink-0 rounded-full ${COLOR[m.level]}`} />
                <span className="flex-1 truncate">
                  {node.blackMove ? `…${node.blackMove}` : `1.${node.whiteMove}`}
                  {node.openingName && <span className="ml-1 text-xs text-ink-300">({node.openingName})</span>}
                  {node.isDecisionPoint && <span className="ml-1 text-accent-decision">⚡</span>}
                </span>
                {s && (
                  <span className="text-xs text-ink-400">
                    <span className="text-accent-good">{s.correct}</span>
                    <span className="mx-1 text-ink-500">/</span>
                    <span className="text-accent-bad">{s.wrong}</span>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, color }) {
  return (
    <div className="card">
      <div className="text-xs uppercase tracking-wide text-ink-400">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${color}`}>{value}</div>
    </div>
  )
}
