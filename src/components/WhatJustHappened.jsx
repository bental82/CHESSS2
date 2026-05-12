import { useEffect, useMemo, useState } from 'react'
import { Chessboard } from 'react-chessboard'
import { Chess } from 'chess.js'
import { allNodes, nodeById, formatPgn } from '../lib/tree.js'
import { recordResult } from '../lib/storage.js'
import PlanCard from './PlanCard.jsx'

// Pick a random node that has a parent and a non-empty blackMove (so we can ask "what move now?")
function pickQuestion(prevId) {
  const candidates = allNodes.filter(
    (n) => n.blackMove && n.whiteMove && n.id !== prevId
  )
  return candidates[Math.floor(Math.random() * candidates.length)]
}

// Build "wrong branch" options from siblings of the node
function buildOptions(node) {
  // The right answer is node.openingName or "the line you're in"
  // We'll generate 4 options: 1 correct opening identification, 3 plausible siblings
  const ancestors = ancestorPath(node)
  const correct = describeLine(node)
  const distractors = sampleOtherLines(node, 3)
  const options = [correct, ...distractors]
  // shuffle
  return options.sort(() => Math.random() - 0.5)
}

function ancestorPath(targetNode) {
  // Walk allNodes via parent linkage — we don't have parent refs, so reconstruct via path
  return targetNode.path || []
}

function describeLine(node) {
  // Find the closest named opening in this node's chain
  if (node.openingName) return node.openingName
  // Walk up by matching the node's path prefix in other nodes — simplest: just label by black move
  return `Line after …${node.blackMove}`
}

function sampleOtherLines(node, count) {
  const all = allNodes
    .filter((n) => n.id !== node.id && (n.openingName || n.blackMove))
    .map(describeLine)
  const unique = Array.from(new Set(all)).filter((s) => s !== describeLine(node))
  const out = []
  while (out.length < count && unique.length) {
    const idx = Math.floor(Math.random() * unique.length)
    out.push(unique.splice(idx, 1)[0])
  }
  return out
}

export default function WhatJustHappened({ startNodeId }) {
  const [question, setQuestion] = useState(() => {
    if (startNodeId && nodeById[startNodeId]?.blackMove) return nodeById[startNodeId]
    return pickQuestion(null)
  })
  const [phase, setPhase] = useState('identify') // identify → response → plan → done
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [feedback, setFeedback] = useState(null)
  const [identifyChoice, setIdentifyChoice] = useState(null)
  const [responseInput, setResponseInput] = useState('')

  const options = useMemo(() => buildOptions(question), [question])
  const correctLabel = describeLine(question)
  const positionBeforeWhiteFen = question.positionBeforeWhiteFen

  function next() {
    setQuestion(pickQuestion(question.id))
    setPhase('identify')
    setFeedback(null)
    setIdentifyChoice(null)
    setResponseInput('')
  }

  function chooseIdentify(opt) {
    setIdentifyChoice(opt)
    const correct = opt === correctLabel
    setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }))
    recordResult(question.id, correct)
    setFeedback({
      type: correct ? 'good' : 'bad',
      message: correct
        ? `Correct — this is the ${correctLabel}.`
        : `No — this is the ${correctLabel}.`
    })
    setPhase('response')
  }

  function checkResponse() {
    const expected = stripCheck(question.whiteMove || '')
    const got = stripCheck(responseInput.trim())
    const correct = got.toLowerCase() === expected.toLowerCase()
    recordResult(question.id, correct)
    setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }))
    setFeedback({
      type: correct ? 'good' : 'bad',
      message: correct
        ? `Correct — ${question.whiteMove}. ${question.whiteMoveExplanation || ''}`
        : `Wrong — the move is ${question.whiteMove}. ${question.whiteMoveExplanation || ''}`
    })
    setPhase('plan')
  }

  function showPlan() {
    setPhase('done')
  }

  const isDeviation = !question.children || question.children.length === 0
  const isMainPath = question.frequencyAtMyLevel || ''

  return (
    <div className="mx-auto max-w-4xl p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">What Just Happened?</h2>
          <div className="text-xs text-ink-400">
            Recognize the line, pick the move, recall the plan.
          </div>
        </div>
        <div className="text-xs text-ink-300">Score: {score.correct}/{score.total}</div>
      </div>

      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <div>
          <div style={{ width: 'min(360px, 90vw)' }}>
            <Chessboard
              position={positionBeforeWhiteFen}
              arePiecesDraggable={false}
              boardWidth={Math.min(360, typeof window !== 'undefined' ? window.innerWidth - 32 : 360)}
              customDarkSquareStyle={{ backgroundColor: '#475569' }}
              customLightSquareStyle={{ backgroundColor: '#cbd5e1' }}
              customBoardStyle={{ borderRadius: 4 }}
            />
          </div>
          <div className="mt-2 font-mono text-xs text-ink-300">
            {formatPgn(question.path)}
          </div>
          <div className="mt-1 text-xs text-ink-400">
            Black just played <span className="font-mono text-ink-100">{question.blackMove}</span>.
            It's White's move.
          </div>
        </div>

        <div className="space-y-3">
          {phase === 'identify' && (
            <div className="card">
              <div className="text-sm font-medium">Which line are we in?</div>
              <div className="mt-3 grid gap-2">
                {options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => chooseIdentify(opt)}
                    className="rounded-md border border-ink-700 bg-ink-800 px-3 py-2 text-left text-sm hover:bg-ink-700"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'response' && (
            <div className="card">
              <div className="text-sm font-medium">What's the correct White response?</div>
              <div className="mt-3 flex gap-2">
                <input
                  className="flex-1 rounded-md border border-ink-600 bg-ink-900 px-3 py-2 font-mono text-sm focus:border-accent focus:outline-none"
                  value={responseInput}
                  onChange={(e) => setResponseInput(e.target.value)}
                  placeholder="e.g. Nxc6"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && checkResponse()}
                />
                <button className="btn-primary" onClick={checkResponse}>Check</button>
              </div>
              <div className="mt-2 text-xs text-ink-400">
                Enter the SAN move (e.g. Nf3, exd5, O-O).
              </div>
            </div>
          )}

          {phase === 'plan' && (
            <div className="card">
              <div className="text-sm font-medium">What's the plan now?</div>
              <div className="mt-2">
                <button className="btn-primary" onClick={showPlan}>Reveal plan</button>
              </div>
            </div>
          )}

          {phase === 'done' && question.plan && (
            <PlanCard plan={question.plan} />
          )}

          {feedback && (
            <div
              className={
                'card text-sm ' +
                (feedback.type === 'good'
                  ? 'border-accent-good/40 bg-accent-good/10'
                  : 'border-accent-bad/40 bg-accent-bad/10')
              }
            >
              {feedback.message}
            </div>
          )}

          {(phase === 'plan' || phase === 'done') && (
            <button className="btn-ghost w-full" onClick={next}>Next question →</button>
          )}
        </div>
      </div>
    </div>
  )
}

function stripCheck(san) {
  return san.replace(/[+#]/g, '')
}
