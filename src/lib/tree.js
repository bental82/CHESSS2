import { Chess } from 'chess.js'
import rawTree from '../data/repertoire-tree.json'

// Walk the tree, computing FEN and pgn for every node.
// Each node represents the position AFTER all moves up to and including its whiteMove
// (i.e. it's Black's turn at that fen, unless the node has no whiteMove).
//
// Sequence: for a node with blackMove + whiteMove, starting from parent FEN
//   1. play blackMove (now White to move)
//   2. play whiteMove (now Black to move)
//
// Root has no blackMove, just a whiteMove from the start position.

function enrich(node, parentChess, parentPath) {
  const chess = new Chess(parentChess.fen())
  const path = [...parentPath]

  let positionBeforeWhiteFen = null
  let positionBeforeWhitePgn = null

  if (node.blackMove) {
    try {
      chess.move(node.blackMove)
      path.push({ side: 'b', move: node.blackMove })
    } catch (e) {
      console.warn(`Invalid black move ${node.blackMove} at ${node.id}:`, e.message)
    }
  }
  // FEN where the player must respond to Black's last move (this is the "question" position)
  positionBeforeWhiteFen = chess.fen()
  positionBeforeWhitePgn = chess.history({ verbose: false }).join(' ')

  if (node.whiteMove) {
    try {
      chess.move(node.whiteMove)
      path.push({ side: 'w', move: node.whiteMove })
    } catch (e) {
      console.warn(`Invalid white move ${node.whiteMove} at ${node.id}:`, e.message)
    }
  }

  const enriched = {
    ...node,
    fen: chess.fen(),
    positionBeforeWhiteFen,
    positionBeforeWhitePgn,
    path,
    pgn: chess.history({ verbose: false }).join(' '),
    children: (node.children || []).map((child) => enrich(child, chess, path))
  }
  return enriched
}

export const tree = enrich(rawTree, new Chess(), [])

// Flatten for lookup / iteration
export function flatten(node, acc = []) {
  acc.push(node)
  for (const child of node.children || []) flatten(child, acc)
  return acc
}

export const allNodes = flatten(tree)
export const nodeById = Object.fromEntries(allNodes.map((n) => [n.id, n]))

export function formatPgn(path) {
  if (!path || !path.length) return ''
  const chess = new Chess()
  for (const step of path) {
    try { chess.move(step.move) } catch { /* ignore */ }
  }
  const verbose = chess.history()
  let out = ''
  for (let j = 0; j < verbose.length; j++) {
    if (j % 2 === 0) out += `${Math.floor(j / 2) + 1}.${verbose[j]} `
    else out += `${verbose[j]} `
  }
  return out.trim()
}

export function pathBreadcrumb(path) {
  return formatPgn(path)
}

// Convert tree to react-d3-tree format
export function toD3(node) {
  const label = node.blackMove
    ? `${node.blackMove}` + (node.openingName ? ` (${node.openingName})` : '')
    : `Start: 1.${node.whiteMove}`
  return {
    name: label,
    attributes: {
      id: node.id,
      whiteResponse: node.whiteMove,
      decision: node.isDecisionPoint ? 'yes' : '',
      category: node.category || 'main'
    },
    children: (node.children || []).map(toD3)
  }
}
