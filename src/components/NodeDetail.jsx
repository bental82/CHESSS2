import { Chessboard } from 'react-chessboard'
import PlanCard from './PlanCard.jsx'
import { formatPgn } from '../lib/tree.js'

export default function NodeDetail({ node, onDrill, onWJH }) {
  const fen = node.fen
  return (
    <div className="space-y-4 p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-ink-50">
                {node.openingName || (node.blackMove ? `After …${node.blackMove}` : '1.e4')}
              </h2>
              {node.isDecisionPoint && <span className="badge-decision">⚡ Decision Point</span>}
              {node.frequencyAtMyLevel && <span className="chip">Freq: {node.frequencyAtMyLevel}</span>}
            </div>
            <div className="mt-1 font-mono text-xs text-ink-300">
              {formatPgn(node.path) || '(start)'}
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-ink-700 bg-ink-800">
        <div style={{ maxWidth: 360 }}>
          <Chessboard
            position={fen}
            arePiecesDraggable={false}
            boardWidth={Math.min(360, typeof window !== 'undefined' ? window.innerWidth - 48 : 360)}
            customBoardStyle={{ borderRadius: 4 }}
            customDarkSquareStyle={{ backgroundColor: '#475569' }}
            customLightSquareStyle={{ backgroundColor: '#cbd5e1' }}
          />
        </div>
      </div>

      {node.blackMoveDescription && (
        <div className="card">
          <div className="text-xs uppercase tracking-wide text-ink-400">Why Black played this</div>
          <div className="mt-1 text-sm text-ink-100">{node.blackMoveDescription}</div>
        </div>
      )}

      {node.whiteMove && (
        <div className="card border-accent/30">
          <div className="text-xs uppercase tracking-wide text-ink-400">White's response</div>
          <div className="mt-1 font-mono text-lg text-accent">{node.whiteMove}</div>
          {node.whiteMoveExplanation && (
            <div className="mt-1 text-sm text-ink-100">{node.whiteMoveExplanation}</div>
          )}
        </div>
      )}

      {node.isDecisionPoint && node.decisionPointNote && (
        <div className="card border-accent-decision/40 bg-accent-decision/5">
          <div className="text-xs uppercase tracking-wide text-accent-decision">Decision Point</div>
          <div className="mt-1 text-sm text-ink-100">{node.decisionPointNote}</div>
          {node.children?.length > 0 && (
            <div className="mt-2 space-y-1">
              <div className="text-xs text-ink-400">Possible branches:</div>
              {node.children.map((c) => (
                <div key={c.id} className="text-xs">
                  <span className="font-mono text-ink-100">{c.blackMove}</span>
                  <span className="text-ink-400"> — {c.blackMoveDescription || c.openingName || ''}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {node.plan && <PlanCard plan={node.plan} />}

      <div className="flex flex-wrap gap-2 pt-2">
        <button className="btn-primary" onClick={() => onDrill(node.id)}>
          Drill this line
        </button>
        <button className="btn-ghost" onClick={() => onWJH(node.id)}>
          Practice deviations
        </button>
      </div>
    </div>
  )
}
