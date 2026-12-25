import Papa from 'papaparse'

export const CSV_HEADERS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
] as const

export interface Company {
  readonly cin: string
  readonly name: string
  readonly oldName: string | null
  readonly state: string
  readonly incorporated: string
  readonly status: string
  readonly paidUpCapitalInr: number
}

export interface CompanyDirectory {
  readonly companies: readonly Company[]
  readonly byCin: ReadonlyMap<string, Company>
  readonly states: readonly string[]
  readonly statuses: readonly string[]
}

export class CompanyDataError extends Error {
  readonly row?: number

  constructor(message: string, row?: number) {
    super(row === undefined ? message : `CSV record ${row}: ${message}`)
    this.name = 'CompanyDataError'
    this.row = row
  }
}

const collator = new Intl.Collator('en-IN')
export const compareText = (a: string, b: string) => collator.compare(a, b)

export function compareCompanies(a: Company, b: Company): number {
  return compareText(a.name, b.name) || compareText(a.state, b.state) || compareText(a.cin, b.cin)
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

/** Parse all records atomically: never expose a silently truncated or partial directory. */
export function parseCompaniesCsv(raw: string): CompanyDirectory {
  const text = raw.replace(/^\uFEFF/, '')
  if (!text.trim()) throw new CompanyDataError('The company list is empty.')

  // Check before header mode: Papa Parse otherwise renames duplicate headers automatically.
  const headerResult = Papa.parse<string[]>(text, { preview: 1, skipEmptyLines: 'greedy' })
  const headers = (headerResult.data[0] ?? []).map((value) => value.trim())
  if (
    headerResult.errors.length ||
    headers.length !== CSV_HEADERS.length ||
    new Set(headers).size !== CSV_HEADERS.length ||
    CSV_HEADERS.some((header) => !headers.includes(header))
  ) {
    throw new CompanyDataError(
      `Expected exactly these seven unique headers: ${CSV_HEADERS.join(', ')}.`,
      1,
    )
  }

  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
    transformHeader: (header) => header.trim(),
    transform: (value) => value.trim(),
  })
  const problem = parsed.errors[0]
  if (problem) {
    throw new CompanyDataError(
      problem.message,
      problem.row === undefined ? undefined : problem.row + 2,
    )
  }
  if (parsed.data.length === 0) throw new CompanyDataError('The company list contains no records.')

  const byCin = new Map<string, Company>()
  const companies = parsed.data.map((row, index): Company => {
    const recordNumber = index + 2 // CSV record number (header = 1), excluding skipped blank records.
    for (const header of CSV_HEADERS) {
      if (header !== 'old_name' && !row[header]) {
        throw new CompanyDataError(`Missing required value: ${header}.`, recordNumber)
      }
    }
    const cin = row.company_number!.toUpperCase()
    if (!/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(cin)) {
      throw new CompanyDataError(
        'company_number must be a complete 21-character CIN.',
        recordNumber,
      )
    }
    if (byCin.has(cin)) throw new CompanyDataError(`Duplicate CIN: ${cin}.`, recordNumber)
    if (!isCalendarDate(row.incorporated!)) {
      throw new CompanyDataError(
        'incorporated must be a valid YYYY-MM-DD calendar date.',
        recordNumber,
      )
    }
    const capitalText = row.paid_up_capital_inr!
    const capital = Number(capitalText)
    if (!/^\d+$/.test(capitalText) || !Number.isSafeInteger(capital)) {
      throw new CompanyDataError(
        'paid_up_capital_inr must be a non-negative safe integer.',
        recordNumber,
      )
    }
    const company: Company = Object.freeze({
      cin,
      name: row.name!,
      oldName: row.old_name || null,
      state: row.state!,
      incorporated: row.incorporated!,
      status: row.status!,
      paidUpCapitalInr: capital,
    })
    byCin.set(cin, company)
    return company
  })

  return {
    companies: Object.freeze(companies.sort(compareCompanies)),
    byCin,
    states: Object.freeze(
      [...new Set(companies.map((company) => company.state))].sort(compareText),
    ),
    statuses: Object.freeze(
      [...new Set(companies.map((company) => company.status))].sort(compareText),
    ),
  }
}

export type FetchCsv = (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'text'>>

/** Shares an in-flight/successful load, including React StrictMode's development remount. */
export function createCompanyRepository(
  fetchCsv: FetchCsv = (url) => fetch(url),
  baseUrl = import.meta.env.BASE_URL,
) {
  let pending: Promise<CompanyDirectory> | undefined
  return {
    load(): Promise<CompanyDirectory> {
      pending ??= (async () => {
        const response = await fetchCsv(`${baseUrl.replace(/\/?$/, '/')}companies.csv`)
        if (!response.ok)
          throw new CompanyDataError(`Company list request failed (HTTP ${response.status}).`)
        return parseCompaniesCsv(await response.text())
      })().catch((error: unknown) => {
        pending = undefined // A retry must issue a fresh request after any failure.
        throw error
      })
      return pending
    },
  }
}

const repository = createCompanyRepository()
export const loadCompanies = () => repository.load()
