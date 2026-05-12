import { useMemo, useState } from 'react'
import { Chessboard } from 'react-chessboard'
import { allNodes } from '../lib/tree.js'
import { recordResult } from '../lib/storage.js'
import PlanCard from './PlanCard.jsx'

const nodesWithPlans = allNodes.filter((n) => n.plan && n.plan.shortDescription)

function pick(prev) {
  if (!nodesWithPlans.length) return null
  const candidates = nodesWithPlans.filter((n) => n.id !== prev)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

export default function PlanQuiz() {
  const [node, setNode] = useState(() => pick(null))
  const [shown, setShown] = useState(false)
  const [score, setScore] = useState({ remembered: 0, total: 0 })

  if (!node) {
    return <div className="p-6 text-sm text-ink-300">No plans available.</div>
  }

  function next(remembered) {
    setScore((s) => ({
      remembered: s.remembered + (remembered ? 1 : 0),
      total: s.total + 1
    }))
    recordResult(node.id, remembered)
    setNode(pick(node.id))
    setShown(false)
  }

  return (
    <div className="mx-auto max-w-4xl p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Plan Recall</h2>
        <div className="text-xs text-ink-300">Score: {score.remembered}/{score.total}</div>
      </div>
      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <div>
          <div style={{ width: 'min(360px, 90vw)' }}>
            <Chessboard
              position={node.fen}
              arePiecesDraggable={false}
              boardWidth={Math.min(360, typeof window !== 'undefined' ? window.innerWidth - 32 : 360)}
              customDarkSquareStyle={{ backgroundColor: '#475569' }}
              customLightSquareStyle={{ backgroundColor: '#cbd5e1' }}
              customBoardStyle={{ borderRadius: 4 }}
            />
          </div>
          <div className="mt-2 text-sm">
            <div className="font-semibold">{node.openingName || `After …${node.blackMove}`}</div>
            <div className="font-mono text-xs text-ink-300">{node.pgn}</div>
          </div>
        </div>
        <div className="space-y-3">
          {!shown ? (
            <div className="card">
              <div className="text-sm font-medium">What's the plan in this position?</div>
              <div className="mt-1 text-xs text-ink-400">
                Think: piece targets, attacking idea, opponent's typical mistakes.
              </div>
              <button className="btn-primary mt-3" onClick={() => setShown(true)}>
                Reveal
              </button>
            </div>
          ) : (
            <>
              <PlanCard plan={node.plan} />
              <div className="flex gap-2">
                <button className="btn-primary flex-1" onClick={() => next(true)}>I remembered</button>
                <button className="btn-ghost flex-1" onClick={() => next(false)}>I didn't</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
