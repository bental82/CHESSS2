export default function PlanCard({ plan }) {
  if (!plan) return null
  return (
    <div className="card border-accent/30 bg-accent/5">
      <div className="text-xs uppercase tracking-wide text-accent">Plan</div>
      <p className="mt-1 text-sm font-medium text-ink-50">{plan.shortDescription}</p>
      {plan.attacking && (
        <div className="mt-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Attacking idea</div>
          <p className="text-sm text-ink-100">{plan.attacking}</p>
        </div>
      )}
      {plan.pieceTargets && Object.keys(plan.pieceTargets).length > 0 && (
        <div className="mt-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Piece targets</div>
          <ul className="mt-1 space-y-0.5">
            {Object.entries(plan.pieceTargets).map(([k, v]) => (
              <li key={k} className="text-sm">
                <span className="font-mono text-accent">{k}</span>
                <span className="text-ink-200"> — {v}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {plan.opponentMistakes && plan.opponentMistakes.length > 0 && (
        <div className="mt-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Typical opponent mistakes</div>
          <ul className="mt-1 list-disc pl-5">
            {plan.opponentMistakes.map((m, i) => (
              <li key={i} className="text-sm text-ink-200">{m}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
