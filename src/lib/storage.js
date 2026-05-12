const KEY = 'cot:state:v1'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    return { ...defaultState(), ...JSON.parse(raw) }
  } catch {
    return defaultState()
  }
}

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('localStorage save failed', e)
  }
}

function defaultState() {
  return {
    nodeStats: {}, // { [nodeId]: { correct, wrong, lastSeen } }
    settings: {
      orientation: 'white',
      pieceSet: 'default',
      confirmMoves: false,
      darkMode: true
    },
    streak: { lastDate: null, count: 0 }
  }
}

let state = load()
const listeners = new Set()

export function getState() { return state }

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function emit() {
  for (const fn of listeners) fn(state)
}

export function recordResult(nodeId, correct) {
  const cur = state.nodeStats[nodeId] || { correct: 0, wrong: 0, lastSeen: null }
  state = {
    ...state,
    nodeStats: {
      ...state.nodeStats,
      [nodeId]: {
        correct: cur.correct + (correct ? 1 : 0),
        wrong: cur.wrong + (correct ? 0 : 1),
        lastSeen: new Date().toISOString()
      }
    }
  }
  bumpStreak()
  save(state)
  emit()
}

function bumpStreak() {
  const today = new Date().toISOString().slice(0, 10)
  const last = state.streak.lastDate
  if (last === today) return
  let count = state.streak.count
  if (!last) count = 1
  else {
    const lastDate = new Date(last)
    const todayDate = new Date(today)
    const diff = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24))
    count = diff === 1 ? count + 1 : 1
  }
  state = { ...state, streak: { lastDate: today, count } }
}

export function setSetting(key, value) {
  state = { ...state, settings: { ...state.settings, [key]: value } }
  save(state)
  emit()
}

export function resetAll() {
  state = defaultState()
  save(state)
  emit()
}

export function importState(payload) {
  state = { ...defaultState(), ...payload }
  save(state)
  emit()
}

export function masteryFor(nodeId) {
  const s = state.nodeStats[nodeId]
  if (!s) return { level: 'unfamiliar', score: 0 }
  const total = s.correct + s.wrong
  if (total === 0) return { level: 'unfamiliar', score: 0 }
  const ratio = s.correct / total
  if (total >= 3 && ratio >= 0.8) return { level: 'mastered', score: ratio }
  if (ratio >= 0.5) return { level: 'shaky', score: ratio }
  return { level: 'weak', score: ratio }
}
