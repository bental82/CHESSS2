import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import { tree, allNodes, nodeById, formatPgn } from '../lib/tree.js'
import { recordResult } from '../lib/storage.js'
import PlanCard from './PlanCard.jsx'

const MODES = [
  { id: 'learn', label: 'Learn', desc: 'Hints, no penalty, shows the move if wrong.' },
  { id: 'practice', label: 'Practice', desc: 'Quiet feedback, retry allowed.' },
  { id: 'test', label: 'Test', desc: 'No hints, no retry — scores honestly.' }
]

// Pick a path through the tree starting at startNode.
// Each step is { side, move, nodeId } for the move actually played.
function buildPath(startNode) {
  const path = []
  // Include moves leading TO startNode (from root)
  // We reconstruct by walking from root
  let cursor = tree
  const targetPath = startNode?.path || []
  // Replay startNode.path so the user resumes context
  // Actually, simpler: drill the subtree starting at startNode by playing
  // its line down through one of its descendants (pick first child each time).
  // For starter, we'll drill ALL moves from root through startNode, then continue.

  // Walk from root collecting white moves to play, then continue through the subtree
  const moves = []
  // Reconstruct ancestor path from startNode if available
  if (startNode && startNode.path && startNode.path.length) {
    moves.push(...startNode.path)
  }
  // Continue down first child until leaf
  let node = startNode || tree
  while (node && node.children && node.children.length) {
    const child = node.children[0]
    if (child.blackMove) moves.push({ side: 'b', move: child.blackMove, nodeId: child.id })
    if (child.whiteMove) moves.push({ side: 'w', move: child.whiteMove, nodeId: child.id })
    node = child
  }
  // If startNode is root, prepend root's whiteMove
  if (!startNode || startNode.id === 'root') {
    if (tree.whiteMove) moves.unshift({ side: 'w', move: tree.whiteMove, nodeId: 'root' })
  }
  return moves
}

export default function DrillMode({ startNodeId }) {
  const [mode, setMode] = useState('practice')
  const startNode = startNodeId ? nodeById[startNodeId] : tree
  const [path, setPath] = useState(() => buildPath(startNode))
  const [stepIndex, setStepIndex] = useState(0)
  const [chess] = useState(() => new Chess())
  const [boardFen, setBoardFen] = useState(chess.fen())
  const [feedback, setFeedback] = useState(null) // { type, message }
  const [score, setScore] = useState({ correct: 0, wrong: 0 })

  // Reset when startNode changes
  useEffect(() => {
    const newPath = buildPath(startNode)
    setPath(newPath)
    setStepIndex(0)
    chess.reset()
    setBoardFen(chess.fen())
    setFeedback(null)
    setScore({ correct: 0, wrong: 0 })
  }, [startNodeId]) // eslint-disable-line

  // Auto-play black moves
  useEffect(() => {
    if (stepIndex >= path.length) return
    const step = path[stepIndex]
    if (step.side === 'b') {
      const t = setTimeout(() => {
        chess.move(step.move)
        setBoardFen(chess.fen())
        setStepIndex(stepIndex + 1)
      }, 350)
      return () => clearTimeout(t)
    }
  }, [stepIndex, path]) // eslint-disable-line

  const currentStep = path[stepIndex]
  const expectingWhite = currentStep && currentStep.side === 'w'
  const currentNode = currentStep ? nodeById[currentStep.nodeId] : null

  // Build breadcrumb of moves played so far
  const playedPath = useMemo(() => path.slice(0, stepIndex), [path, stepIndex])

  function onDrop(from, to, piece) {
    if (!expectingWhite) return false
    const isPromotion = piece && piece.toLowerCase().endsWith('p') &&
      ((piece[0] === 'w' && to[1] === '8') || (piece[0] === 'b' && to[1] === '1'))
    const attempt = { from, to, promotion: isPromotion ? 'q' : undefined }
    const expected = currentStep.move
    // Try the move
    const sandbox = new Chess(chess.fen())
    let played = null
    try {
      played = sandbox.move(attempt)
    } catch {
      played = null
    }
    if (!played) {
      setFeedback({ type: 'bad', message: 'Illegal move.' })
      return false
    }
    if (played.san === expected || stripCheck(played.san) === stripCheck(expected)) {
      chess.move(attempt)
      setBoardFen(chess.fen())
      recordResult(currentStep.nodeId, true)
      setScore((s) => ({ ...s, correct: s.correct + 1 }))
      setFeedback({ type: 'good', message: `Correct — ${expected}` })
      setStepIndex(stepIndex + 1)
      return true
    } else {
      recordResult(currentStep.nodeId, false)
      setScore((s) => ({ ...s, wrong: s.wrong + 1 }))
      if (mode === 'learn') {
        setFeedback({ type: 'bad', message: `Wrong — correct is ${expected}. ${currentNode?.whiteMoveExplanation || ''}` })
        // auto-play the correct move
        chess.move(expected)
        setBoardFen(chess.fen())
        setStepIndex(stepIndex + 1)
        return true
      } else if (mode === 'practice') {
        setFeedback({ type: 'bad', message: `Wrong — try again.` })
        return false
      } else {
        setFeedback({ type: 'bad', message: `Wrong — correct was ${expected}.` })
        chess.move(expected)
        setBoardFen(chess.fen())
        setStepIndex(stepIndex + 1)
        return true
      }
    }
  }

  function reset() {
    const newPath = buildPath(startNode)
    setPath(newPath)
    setStepIndex(0)
    chess.reset()
    setBoardFen(chess.fen())
    setFeedback(null)
    setScore({ correct: 0, wrong: 0 })
  }

  function showHint() {
    if (expectingWhite) {
      setFeedback({ type: 'hint', message: `Hint: ${currentStep.move}` })
    }
  }

  const finished = stepIndex >= path.length
  const decisionAlert = currentNode?.isDecisionPoint && expectingWhite

  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs uppercase tracking-wide text-ink-400">Drill</div>
          <div className="text-sm text-ink-100">
            <span className="font-mono">{formatPgn(playedPath) || '(start)'}</span>
          </div>
          {startNode && (
            <div className="text-xs text-ink-400">
              Line: {startNode.openingName || (startNode.blackMove ? `…${startNode.blackMove}` : '1.e4')}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors ' +
                (mode === m.id ? 'bg-accent text-ink-900' : 'bg-ink-700 text-ink-100')
              }
              title={m.desc}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <div>
          <div style={{ width: 'min(420px, 90vw)' }}>
            <Chessboard
              position={boardFen}
              onPieceDrop={onDrop}
              boardWidth={Math.min(420, typeof window !== 'undefined' ? window.innerWidth - 32 : 420)}
              arePiecesDraggable={expectingWhite && !finished}
              customDarkSquareStyle={{ backgroundColor: '#475569' }}
              customLightSquareStyle={{ backgroundColor: '#cbd5e1' }}
              customBoardStyle={{ borderRadius: 4 }}
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={reset}>Restart</button>
            {mode !== 'test' && expectingWhite && (
              <button className="btn-outline" onClick={showHint}>Hint</button>
            )}
            <div className="ml-auto flex items-center gap-3 text-xs text-ink-300">
              <span className="text-accent-good">✓ {score.correct}</span>
              <span className="text-accent-bad">✗ {score.wrong}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {decisionAlert && (
            <div className="card border-accent-decision/40 bg-accent-decision/10">
              <div className="badge-decision">⚡ Decision Point</div>
              {currentNode?.decisionPointNote && (
                <p className="mt-1 text-sm">{currentNode.decisionPointNote}</p>
              )}
            </div>
          )}
          {feedback && (
            <div
              className={
                'card ' +
                (feedback.type === 'good'
                  ? 'border-accent-good/40 bg-accent-good/10'
                  : feedback.type === 'hint'
                    ? 'border-accent/40 bg-accent/10'
                    : 'border-accent-bad/40 bg-accent-bad/10')
              }
            >
              <div className="text-sm">{feedback.message}</div>
            </div>
          )}
          {finished && (
            <div className="card border-accent-good/40 bg-accent-good/10">
              <div className="text-sm font-medium">Line complete.</div>
              <div className="mt-1 text-xs text-ink-300">
                {score.correct} correct / {score.wrong} wrong
              </div>
              {currentNode?.plan && <div className="mt-3"><PlanCard plan={currentNode.plan} /></div>}
            </div>
          )}
          {!finished && currentNode?.plan && (
            <PlanCard plan={currentNode.plan} />
          )}
        </div>
      </div>
    </div>
  )
}

function stripCheck(san) {
  return san.replace(/[+#]/g, '')
}
