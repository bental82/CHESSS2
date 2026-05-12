import { useRef } from 'react'
import { useStore } from '../lib/useStore.js'
import { setSetting, resetAll, importState, getState } from '../lib/storage.js'
import repertoireJson from '../data/repertoire-tree.json'

export default function Settings() {
  const state = useStore()
  const fileRef = useRef(null)

  function exportProgress() {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `opening-trainer-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function exportRepertoire() {
    const blob = new Blob([JSON.stringify(repertoireJson, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'repertoire-tree.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function importProgress(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result)
        importState(payload)
      } catch (err) {
        alert('Invalid file: ' + err.message)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4">
      <h2 className="text-lg font-semibold">Settings</h2>

      <div className="card space-y-3">
        <SettingRow label="Board orientation">
          <select
            className="rounded-md border border-ink-600 bg-ink-900 px-2 py-1 text-sm"
            value={state.settings.orientation}
            onChange={(e) => setSetting('orientation', e.target.value)}
          >
            <option value="white">White</option>
            <option value="black">Black</option>
          </select>
        </SettingRow>
        <SettingRow label="Confirm moves before playing">
          <input
            type="checkbox"
            checked={!!state.settings.confirmMoves}
            onChange={(e) => setSetting('confirmMoves', e.target.checked)}
          />
        </SettingRow>
        <SettingRow label="Dark mode">
          <input
            type="checkbox"
            checked={!!state.settings.darkMode}
            onChange={(e) => {
              setSetting('darkMode', e.target.checked)
              document.documentElement.classList.toggle('dark', e.target.checked)
            }}
          />
        </SettingRow>
      </div>

      <div className="card space-y-2">
        <div className="text-sm font-semibold">Repertoire</div>
        <p className="text-xs text-ink-400">
          The repertoire is bundled as <span className="font-mono">src/data/repertoire-tree.json</span>.
          Export it, edit, and replace the file to refine lines.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-outline" onClick={exportRepertoire}>Export repertoire JSON</button>
        </div>
      </div>

      <div className="card space-y-2">
        <div className="text-sm font-semibold">Progress data</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-outline" onClick={exportProgress}>Export progress</button>
          <button className="btn-outline" onClick={() => fileRef.current?.click()}>Import progress</button>
          <input ref={fileRef} type="file" accept="application/json" onChange={importProgress} className="hidden" />
          <button
            className="btn-outline border-accent-bad/40 text-accent-bad hover:bg-accent-bad/10"
            onClick={() => {
              if (confirm('Reset all progress? This cannot be undone.')) resetAll()
            }}
          >
            Reset progress
          </button>
        </div>
      </div>
    </div>
  )
}

function SettingRow({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      {children}
    </div>
  )
}
