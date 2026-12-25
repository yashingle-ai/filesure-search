import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import Papa from 'papaparse'

export const suppliedCsv = readFileSync(resolve('companies.csv'), 'utf8')
export const suppliedRows = Papa.parse<Record<string, string>>(suppliedCsv, {
  header: true,
  skipEmptyLines: true,
}).data

// Fault fixtures alter copies of real supplied records in memory only.
export function csvWith(overrides: Record<string, string>, rowIndex = 0) {
  return Papa.unparse([{ ...suppliedRows[rowIndex], ...overrides }])
}
