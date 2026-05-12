import { useState } from 'react'
import TreeView from './components/TreeView.jsx'
import DrillMode from './components/DrillMode.jsx'
import WhatJustHappened from './components/WhatJustHappened.jsx'
import PlanQuiz from './components/PlanQuiz.jsx'
import Dashboard from './components/Dashboard.jsx'
import Settings from './components/Settings.jsx'

const TABS = [
  { id: 'tree', label: 'Tree' },
  { id: 'drill', label: 'Drill' },
  { id: 'wjh', label: 'What Just Happened?' },
  { id: 'plans', label: 'Plans' },
  { id: 'progress', label: 'Progress' },
  { id: 'settings', label: 'Settings' }
]

export default function App() {
  const [tab, setTab] = useState('tree')
  const [focusedNodeId, setFocusedNodeId] = useState(null)

  function goDrill(nodeId) {
    setFocusedNodeId(nodeId)
    setTab('drill')
  }
  function goWJH(nodeId) {
    setFocusedNodeId(nodeId)
    setTab('wjh')
  }

  return (
    <div className="flex h-full min-h-screen flex-col bg-ink-900 text-ink-50">
      <header className="border-b border-ink-700 bg-ink-800/80 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">♘</span>
            <span className="font-semibold tracking-tight">Opening Trainer</span>
            <span className="hidden text-xs text-ink-300 sm:inline">— 1.e4 White repertoire</span>
          </div>
          <nav className="flex flex-wrap items-center gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={
                  'rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ' +
                  (tab === t.id
                    ? 'bg-accent text-ink-900'
                    : 'text-ink-200 hover:bg-ink-700')
                }
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {tab === 'tree' && (
          <TreeView
            focusedNodeId={focusedNodeId}
            setFocusedNodeId={setFocusedNodeId}
            onDrill={goDrill}
            onWJH={goWJH}
          />
        )}
        {tab === 'drill' && (
          <DrillMode startNodeId={focusedNodeId} />
        )}
        {tab === 'wjh' && (
          <WhatJustHappened startNodeId={focusedNodeId} />
        )}
        {tab === 'plans' && <PlanQuiz />}
        {tab === 'progress' && (
          <Dashboard onJump={(id) => { setFocusedNodeId(id); setTab('tree') }} />
        )}
        {tab === 'settings' && <Settings />}
      </main>
    </div>
  )
}
