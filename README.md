# Chess Opening Trainer

A React web app for learning a focused **White repertoire around 1.e4** as a unified decision tree.

The core idea: a player doesn't think in terms of "openings" — they think in terms of *"what did Black just play, and what's my response?"* This app treats the entire repertoire as one tree from White's perspective. Each node is *"Black just played X, here's what White plays and why."*

## Stack

- React 18 + Vite
- Tailwind CSS (dark mode default)
- `chess.js` for move validation
- `react-chessboard` for the board UI
- `react-d3-tree` for tree visualization
- `vite-plugin-pwa` for installable PWA
- `localStorage` for all persistent state

No backend, no accounts, no engine analysis.

## Run

```bash
npm install
npm run dev        # local dev server (http://localhost:5173)
npm run build      # production build → dist/
npm run preview    # preview the production build
```

## Deploy

Deploy `dist/` to Vercel, Netlify, GitHub Pages, etc. For Vercel:

```bash
npm run build
# point Vercel at this repo; framework: Vite, build: npm run build, output: dist
```

## Features

| Tab | What it does |
| --- | --- |
| **Tree** | The home screen. Interactive decision tree of the whole repertoire. Click a node to see White's move, the plan, frequency, and drill buttons. Decision points are marked with ⚡. |
| **Drill** | Play through a line from a chosen node. Three modes: *Learn* (hints + reveals), *Practice* (retry-allowed), *Test* (one shot). Breadcrumb shows your path. |
| **What Just Happened?** | Show a position, identify which branch you're in, type the right move, recall the plan. Trains recognition, not memorization. |
| **Plans** | Position + "what's the plan?" recall quiz over every named node. |
| **Progress** | Tree heatmap colored by mastery (green/yellow/red/grey), streak counter, jump-back-to-tree. |
| **Settings** | Board orientation, dark mode toggle, export/import progress JSON, export the repertoire JSON for editing, reset. |

## Editing the repertoire

The entire repertoire lives in **`src/data/repertoire-tree.json`** as one nested tree.

```js
{
  id: "unique-id",
  blackMove?: "e5",              // what Black just played
  blackMoveDescription?: "...",  // why Black plays it
  frequencyAtMyLevel?: "~40%",
  whiteMove?: "Nf3",             // White's response
  whiteMoveExplanation?: "...",  // one-line why
  openingName?: "Scotch Game",   // if this position has a name
  plan?: {
    shortDescription: "...",
    attacking: "...",
    pieceTargets: { "Nf3": "attack e5", ... },
    opponentMistakes: ["...", "..."]
  },
  isDecisionPoint: false,
  decisionPointNote?: "...",
  category: "main" | "survival" | "rare",
  children: [ /* sub-nodes — Black's next move + White's response */ ]
}
```

**Workflow to refine lines:**

1. Go to **Settings → Export repertoire JSON** (or just edit `src/data/repertoire-tree.json` directly).
2. Adjust moves / plans / descriptions.
3. Save the file. The app reloads with your tree.

Moves are validated against `chess.js`. Invalid moves will warn in the console and skip rather than crash.

## Repertoire (current scaffold)

White always plays **1.e4**. Black responses covered:

| Black 1st move | White response | Notes |
| --- | --- | --- |
| 1...e5 | 2.Nf3 | Decision point → Scotch / Petroff / Philidor |
| 1...c5 | 2.c3 | Alapin (no open Sicilian) |
| 1...c6 | 2.d4 d5 3.e5 | Advance Caro-Kann |
| 1...e6 | 2.d4 d5 3.exd5 | Exchange French |
| 1...d5 | 2.exd5 | Scandinavian |
| 1...Nf6 | 2.e5 Nd5 3.d4 | Alekhine |
| 1...d6 / g6 / b6 / other | 2.d4 (classical) | Pirc / Modern / Owen / anti-systems |

Main weapon depth: **Scotch** with both 4...Nf6 (Mieses) and 4...Bc5 (Classical) main lines.

The current move list is a starting point — refine against your Chessable course by editing the JSON.

## Design choices

- **The tree is the home screen.** Not a menu of openings.
- **Plans are always visible.** Every screen showing a position shows the plan for it.
- **Decision points are dramatic.** Purple highlight + ⚡ badge.
- **No fluff.** No "Great job!", no badges beyond the heatmap and streak.
- **Mobile.** The tree view falls back to a collapsible linear list on phones; drilling works on any screen.
- **PWA.** Installable, works offline after first load.

## Defaults picked (and noted here per spec)

- **Tree visualization:** `react-d3-tree` vertical orientation with step-path links, collapsible from depth 2.
- **Mobile fallback** for the tree is a collapsible nested list (depth-indented) rather than a horizontal-scroll d3 tree.
- **Mastery thresholds:** mastered = ≥80% correct with ≥3 attempts; shaky = ≥50%; weak = <50%; unfamiliar = never seen.
- **Streak:** counts distinct days you logged any answer; breaks if a calendar day is skipped.
- **PWA icons:** SVG-only (`favicon.svg`). Replace with PNGs in `public/` if you want native install icons.
- **Keyboard shortcuts:** none yet — drag pieces on the board. (Easy to add later.)
- **Move validation:** SAN-based, ignores `+/#` check/mate marks. Promotion is always to queen.

## License

Personal use.
