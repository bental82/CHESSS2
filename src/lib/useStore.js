import { useEffect, useState } from 'react'
import { getState, subscribe } from './storage'

export function useStore() {
  const [state, setState] = useState(getState())
  useEffect(() => subscribe(setState), [])
  return state
}
