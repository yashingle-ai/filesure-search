/** Optimal string alignment: insert/delete/replace/adjacent-swap each cost one. */
export function editDistance(a: string, b: string): number {
  const left = Array.from(a)
  const right = Array.from(b)
  const rows = Array.from({ length: left.length + 1 }, () =>
    Array<number>(right.length + 1).fill(0),
  )
  for (let i = 0; i <= left.length; i += 1) rows[i]![0] = i
  for (let j = 0; j <= right.length; j += 1) rows[0]![j] = j
  for (let i = 1; i <= left.length; i += 1) {
    for (let j = 1; j <= right.length; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1
      rows[i]![j] = Math.min(
        rows[i - 1]![j]! + 1,
        rows[i]![j - 1]! + 1,
        rows[i - 1]![j - 1]! + cost,
      )
      if (i >= 2 && j >= 2 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1]) {
        rows[i]![j] = Math.min(rows[i]![j]!, rows[i - 2]![j - 2]! + 1)
      }
    }
  }
  return rows[left.length]![right.length]!
}

export function allowedEdits(word: string): number {
  const length = Array.from(word).length
  return length <= 3 ? 0 : length <= 7 ? 1 : 2
}
