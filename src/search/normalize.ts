export interface PreparedName {
  readonly full: string
  readonly core: readonly string[]
  readonly suffix: string
  readonly compact: string
}

export function normalizeName(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .map((word) => (word === 'pvt' ? 'private' : word === 'ltd' ? 'limited' : word))
    .join(' ')
}

export function prepareName(value: string): PreparedName {
  const full = normalizeName(value)
  const suffix = full.match(/(?:^| )(private limited|limited|private)$/)?.[1] ?? ''
  const coreText = suffix ? full.slice(0, -suffix.length).trim() : full
  const core = coreText ? coreText.split(' ') : []
  return { full, core, suffix, compact: core.join('') }
}

export const normalizeCin = (value: string) =>
  value
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[\s-]+/g, '')
export const normalizePaste = (value: string) => value.replace(/[\r\n]+/g, ' ')
