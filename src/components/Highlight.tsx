/** Only mark literal characters in the original display text; never inject HTML. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const terms = [
    ...new Set(
      query
        .normalize('NFKC')
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean),
    ),
  ]
  const lower = text.toLowerCase()
  const selected = Array<boolean>(text.length).fill(false)
  for (const term of terms) {
    let position = lower.indexOf(term)
    while (position !== -1) {
      selected.fill(true, position, position + term.length)
      position = lower.indexOf(term, position + term.length)
    }
  }
  const parts = []
  let start = 0
  for (let i = 1; i <= text.length; i += 1) {
    if (i === text.length || selected[i] !== selected[start]) {
      const content = text.slice(start, i)
      parts.push(selected[start] ? <mark key={start}>{content}</mark> : content)
      start = i
    }
  }
  return <>{parts}</>
}
