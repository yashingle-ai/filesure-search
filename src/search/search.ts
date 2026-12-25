import { compareCompanies } from '../data/companies'
import type { Company, CompanyDirectory } from '../data/companies'
import { editDistance } from './distance'
import { normalizeCin, prepareName } from './normalize'
import type { PreparedName } from './normalize'
import { scoreName } from './rank'
import type { MatchKind } from './rank'

interface IndexedCompany {
  company: Company
  current: PreparedName
  former: PreparedName | null
}
export interface SearchIndex {
  directory: CompanyDirectory
  records: readonly IndexedCompany[]
}
export interface SearchHit {
  company: Company
  score: number
  matchedField: 'name' | 'oldName' | 'cin' | null
  matchKind: MatchKind | null
  verifyCin: boolean
}
export type SearchReason =
  'browse' | 'matches' | 'no-matches' | 'filtered-out' | 'invalid' | 'too-long'
export interface SearchResult {
  hits: SearchHit[]
  reason: SearchReason
}

export function createSearchIndex(directory: CompanyDirectory): SearchIndex {
  return {
    directory,
    records: directory.companies.map((company) => ({
      company,
      current: prepareName(company.name),
      former: company.oldName ? prepareName(company.oldName) : null,
    })),
  }
}

function cinMatch(company: Company, candidate: string): SearchHit | null {
  const nearComplete = candidate.length >= 20 && candidate.length <= 22
  const prefix = company.cin.startsWith(candidate)
  const substring = company.cin.includes(candidate)
  if (prefix || substring) {
    return {
      company,
      score: prefix ? 95 : 90,
      matchedField: 'cin',
      matchKind: 'cin-fragment',
      verifyCin: nearComplete,
    }
  }
  if (nearComplete && editDistance(candidate, company.cin) <= 1) {
    return {
      company,
      score: 85,
      matchedField: 'cin',
      matchKind: 'cin-approximate',
      verifyCin: true,
    }
  }
  return null
}

function nameMatch(record: IndexedCompany, query: PreparedName): SearchHit | null {
  const current = scoreName(query, record.current)
  const former = record.former ? scoreName(query, record.former, true) : null
  const useFormer = former !== null && (current === null || former.score > current.score)
  const match = useFormer ? former : current
  return match
    ? {
        company: record.company,
        score: match.score,
        matchedField: useFormer ? 'oldName' : 'name',
        matchKind: match.kind,
        verifyCin: false,
      }
    : null
}

export function search(
  index: SearchIndex,
  rawQuery: string,
  state = '',
  status = '',
): SearchResult {
  const trimmed = rawQuery.trim()
  if (Array.from(trimmed).length > 120) return { hits: [], reason: 'too-long' }
  const eligible = (company: Company) =>
    (!state || company.state === state) && (!status || company.status === status)
  if (!trimmed) {
    const hits: SearchHit[] = index.directory.companies.filter(eligible).map((company) => ({
      company,
      score: 0,
      matchedField: null,
      matchKind: null,
      verifyCin: false,
    }))
    return { hits, reason: hits.length ? 'browse' : 'filtered-out' }
  }

  const cinCandidate = normalizeCin(trimmed)
  const exact = index.directory.byCin.get(cinCandidate)
  if (exact)
    return eligible(exact)
      ? {
          hits: [
            {
              company: exact,
              score: 100,
              matchedField: 'cin',
              matchKind: 'exact',
              verifyCin: false,
            },
          ],
          reason: 'matches',
        }
      : { hits: [], reason: 'filtered-out' }

  const query = prepareName(trimmed)
  if (!query.full) return { hits: [], reason: 'invalid' }
  const numberPath = /\p{N}/u.test(trimmed.normalize('NFKC'))
  if (numberPath && !/^[A-Z0-9]+$/.test(cinCandidate)) return { hits: [], reason: 'invalid' }

  const match = (record: IndexedCompany) =>
    numberPath ? cinMatch(record.company, cinCandidate) : nameMatch(record, query)
  const hits: SearchHit[] = []
  for (const record of index.records) {
    if (!eligible(record.company)) continue
    const hit = match(record)
    if (hit) hits.push(hit)
  }
  hits.sort((a, b) => b.score - a.score || compareCompanies(a.company, b.company))
  if (hits.length) return { hits, reason: 'matches' }
  const hidden = Boolean(state || status) && index.records.some((record) => match(record) !== null)
  return { hits, reason: hidden ? 'filtered-out' : 'no-matches' }
}
