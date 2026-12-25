import { allowedEdits, editDistance } from './distance'
import type { PreparedName } from './normalize'

export type MatchKind =
  | 'exact'
  | 'words'
  | 'prefix'
  | 'typo'
  | 'spacing'
  | 'legal-suffix'
  | 'cin-fragment'
  | 'cin-approximate'
export interface NameMatch {
  score: number
  kind: MatchKind
}

export const WEIGHTS = Object.freeze({
  wordQuality: 80,
  consecutive: 10,
  ordered: 5,
  coverage: 5,
  suffix: 3,
  formerPenalty: 1,
  exactCurrent: 100,
  exactFormer: 99,
  legalOnly: 60,
  fallback: 70,
})

function wordMatch(query: string, word: string): NameMatch | null {
  if (query === word) return { score: 1, kind: 'words' }
  if (word.startsWith(query)) return { score: 0.9, kind: 'prefix' }
  const edits = allowedEdits(query)
  if (edits === 0 || Math.abs(Array.from(query).length - Array.from(word).length) > edits)
    return null
  const distance = editDistance(query, word)
  return distance <= edits
    ? {
        score: 1 - distance / Math.max(Array.from(query).length, Array.from(word).length),
        kind: 'typo',
      }
    : null
}

export function scoreName(
  query: PreparedName,
  candidate: PreparedName,
  former = false,
): NameMatch | null {
  if (!query.full || !candidate.full) return null
  if (query.full === candidate.full)
    return { score: former ? WEIGHTS.exactFormer : WEIGHTS.exactCurrent, kind: 'exact' }
  const penalty = former ? WEIGHTS.formerPenalty : 0
  const tokens = [...new Set(query.core)]
  let best: NameMatch | null = null

  // Core names in this supplied dataset are short. Enumerate distinct assignments,
  // including their order bonuses; a greedy per-word choice can produce a wrong rank.
  if (tokens.length > 0 && tokens.length <= candidate.core.length) {
    const matrix = tokens.map((token) => candidate.core.map((word) => wordMatch(token, word)))
    const assign = (positions: number[], similarities: number[], kinds: MatchKind[]) => {
      if (positions.length === tokens.length) {
        const increasing = positions.every((position, i) => i === 0 || position > positions[i - 1]!)
        const consecutive = positions.every(
          (position, i) => i === 0 || position === positions[i - 1]! + 1,
        )
        const order = consecutive ? WEIGHTS.consecutive : increasing ? WEIGHTS.ordered : 0
        const coverage = positions.length === candidate.core.length ? WEIGHTS.coverage : 0
        const suffix = query.suffix && query.suffix === candidate.suffix ? WEIGHTS.suffix : 0
        const score =
          (WEIGHTS.wordQuality * similarities.reduce((sum, value) => sum + value, 0)) /
            tokens.length +
          order +
          coverage +
          suffix -
          penalty
        const kind = kinds.includes('typo') ? 'typo' : kinds.includes('prefix') ? 'prefix' : 'words'
        if (best === null || score > best.score) best = { score, kind }
        return
      }
      for (let position = 0; position < candidate.core.length; position += 1) {
        const match = matrix[positions.length]![position]
        if (match && !positions.includes(position)) {
          assign([...positions, position], [...similarities, match.score], [...kinds, match.kind])
        }
      }
    }
    assign([], [], [])
  }
  if (best) return best

  if (tokens.length === 0 && query.suffix) {
    const matches =
      candidate.suffix === query.suffix ||
      (query.suffix === 'limited' && candidate.suffix.endsWith('limited')) ||
      (query.suffix === 'private' && candidate.suffix.startsWith('private'))
    return matches ? { score: WEIGHTS.legalOnly - penalty, kind: 'legal-suffix' } : null
  }
  if (candidate.full.startsWith(query.full))
    return { score: WEIGHTS.fallback - penalty, kind: 'prefix' }
  if (query.compact.length >= 4 && candidate.compact.startsWith(query.compact)) {
    return { score: WEIGHTS.fallback - penalty, kind: 'spacing' }
  }
  return null
}
