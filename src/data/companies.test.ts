// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import Papa from 'papaparse'
import { describe, expect, it, vi } from 'vitest'
import {
  CompanyDataError,
  CSV_HEADERS,
  createCompanyRepository,
  parseCompaniesCsv,
} from './companies'
import { csvWith, suppliedCsv, suppliedRows } from '../test/dataset'

describe('supplied dataset', () => {
  const directory = parseCompaniesCsv(suppliedCsv)

  it('107: preserves the original bytes and ships the identical public CSV', () => {
    const original = readFileSync(resolve('companies.csv'))
    expect(createHash('sha256').update(original).digest('hex')).toBe(
      'fad7d590ec092e0fd3c67a2cd499b39f7e7a84906cfc5357fde6277b1a572e09',
    )
    expect(readFileSync(resolve('public/companies.csv')).equals(original)).toBe(true)
    expect(directory.companies).toHaveLength(600)
    expect(directory.byCin.size).toBe(600)
  })

  it('108: keeps 600 records despite only 424 distinct names', () => {
    expect(new Set(directory.companies.map((row) => row.name)).size).toBe(424)
    expect(
      directory.companies.filter((row) => row.name === 'Manthan Logistics Private Limited'),
    ).toHaveLength(5)
  })

  it('106: allows all 510 blank former names without placeholder text', () => {
    expect(directory.companies.filter((row) => row.oldName === null)).toHaveLength(510)
    expect(directory.companies.filter((row) => row.oldName !== null)).toHaveLength(90)
  })

  it('derives sorted complete state and status lists', () => {
    expect(directory.states).toEqual([
      'Delhi',
      'Gujarat',
      'Karnataka',
      'Kerala',
      'Maharashtra',
      'Rajasthan',
      'Tamil Nadu',
      'Telangana',
      'Uttar Pradesh',
      'West Bengal',
    ])
    expect(directory.statuses).toEqual(['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation'])
    expect(
      Object.fromEntries(
        directory.statuses.map((status) => [
          status,
          directory.companies.filter((c) => c.status === status).length,
        ]),
      ),
    ).toEqual({ Active: 339, Amalgamated: 91, 'Strike Off': 85, 'Under Liquidation': 85 })
  })

  it('057 corrected: the three Bluepeak Infra records contain only two Active companies', () => {
    const rows = directory.companies.filter((row) => row.name.startsWith('Bluepeak Infra'))
    expect(rows).toHaveLength(3)
    expect(rows.filter((row) => row.status === 'Active').map((row) => row.cin)).toEqual([
      'U26441RJ1988PLC100137',
      'U20298TN2003PTC150690',
    ])
    expect(directory.byCin.get('U86225WB2009PTC173706')?.status).toBe('Amalgamated')
  })
})

describe('CSV validation', () => {
  it('accepts BOM, whitespace, CRLF and blank lines', () => {
    const csv = `\uFEFF${CSV_HEADERS.map((h) => ` ${h} `).join(',')}\r\n${Object.values(
      suppliedRows[0]!,
    )
      .map((v) => ` ${v} `)
      .join(',')}\r\n\r\n   \r\n`
    const result = parseCompaniesCsv(csv)
    expect(result.companies).toHaveLength(1)
    expect(result.companies[0]?.name).toBe(suppliedRows[0]?.name)
    expect(result.companies[0]?.oldName).toBeNull()
  })

  it('preserves quoted commas, escaped quotes and line breaks in a CSV field', () => {
    const former = `${suppliedRows[3]!.old_name}, "former"\nname`
    expect(parseCompaniesCsv(csvWith({ old_name: former })).companies[0]?.oldName).toBe(former)
  })

  it.each(['', '  \r\n', CSV_HEADERS.join(','), '<!doctype html><html>Not found</html>'])(
    'rejects empty or non-CSV input: %j',
    (value) => {
      expect(() => parseCompaniesCsv(value)).toThrow(CompanyDataError)
    },
  )

  it.each(
    [
      CSV_HEADERS.slice(1),
      [...CSV_HEADERS, 'unexpected'],
      [...CSV_HEADERS.slice(0, -1), 'name'],
      CSV_HEADERS.map((h) => (h === 'name' ? 'NAME' : h)),
    ].map((headers) => ({ headers })),
  )('rejects missing, extra, duplicate or incorrect headers: $headers', ({ headers }) => {
    expect(() =>
      parseCompaniesCsv(`${headers.join(',')}\n${Object.values(suppliedRows[0]!).join(',')}`),
    ).toThrow(/seven unique headers/)
  })

  it('accepts correctly named columns in another order', () => {
    const headers = [...CSV_HEADERS].reverse()
    const csv = Papa.unparse({ fields: headers, data: [headers.map((h) => suppliedRows[0]![h])] })
    expect(parseCompaniesCsv(csv).companies[0]?.cin).toBe(suppliedRows[0]?.company_number)
  })

  it.each(CSV_HEADERS.filter((h) => h !== 'old_name'))(
    '106: rejects a missing required %s value with a record number',
    (field) => {
      expect(() => parseCompaniesCsv(csvWith({ [field]: ' ' }))).toThrow(
        `CSV record 2: Missing required value: ${field}`,
      )
    },
  )

  it.each([
    '2023-02-29',
    '2024-02-30',
    '2023-13-01',
    '2023-04-31',
    '22/07/2023',
    '2023-7-22',
    '0000-01-01',
  ])('rejects invalid date %s', (incorporated) => {
    expect(() => parseCompaniesCsv(csvWith({ incorporated }))).toThrow(/calendar date/)
  })

  it('accepts a real leap day', () => {
    expect(
      parseCompaniesCsv(csvWith({ incorporated: '2024-02-29' })).companies[0]?.incorporated,
    ).toBe('2024-02-29')
  })

  it.each(['-1', '1.5', '1e6', 'NaN', 'Infinity', '1,000', '9007199254740992', '+1'])(
    'rejects invalid capital %s',
    (paid_up_capital_inr) => {
      expect(() => parseCompaniesCsv(csvWith({ paid_up_capital_inr }))).toThrow(
        /non-negative safe integer/,
      )
    },
  )

  it('accepts zero capital and keeps CIN as a string', () => {
    const row = parseCompaniesCsv(csvWith({ paid_up_capital_inr: '0' })).companies[0]!
    expect(row.paidUpCapitalInr).toBe(0)
    expect(row.cin).toBe('U63241UP2023PTC100000')
  })

  it('normalizes CIN case before detecting duplicates', () => {
    const csv = Papa.unparse([
      suppliedRows[0],
      { ...suppliedRows[0], company_number: suppliedRows[0]!.company_number!.toLowerCase() },
    ])
    expect(() => parseCompaniesCsv(csv)).toThrow(/CSV record 3: Duplicate CIN/)
  })

  it.each(['U63241UP2023PTC10000', 'U63241UP2023PTC1000000', 'not-a-cin'])(
    'rejects incomplete or malformed CIN %s',
    (company_number) => {
      expect(() => parseCompaniesCsv(csvWith({ company_number }))).toThrow(/21-character CIN/)
    },
  )

  it.each([
    `${CSV_HEADERS.join(',')}\n${Object.values(suppliedRows[0]!).join(',')},extra`,
    `${CSV_HEADERS.join(',')}\n${Object.values(suppliedRows[0]!).slice(0, 6).join(',')}`,
    `${CSV_HEADERS.join(',')}\n"unterminated`,
  ])('rejects malformed row shape/quoting without exposing partial records', (csv) => {
    expect(() => parseCompaniesCsv(csv)).toThrow(CompanyDataError)
  })
})

describe('fetch and caching', () => {
  const response = (text = suppliedCsv) => ({ ok: true, status: 200, text: async () => text })

  it('104/109: shares in-flight and successful requests; supports a subpath deployment', async () => {
    const fetchCsv = vi.fn(async () => response())
    const repository = createCompanyRepository(fetchCsv, '/filesure-search/')
    const first = repository.load()
    expect(repository.load()).toBe(first)
    expect((await first).companies).toHaveLength(600)
    await repository.load()
    expect(fetchCsv).toHaveBeenCalledExactlyOnceWith('/filesure-search/companies.csv')
  })

  it('105: retries after HTTP errors without attempting to parse the error body', async () => {
    const text = vi.fn(async () => 'error')
    const fetchCsv = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503, text })
      .mockResolvedValueOnce(response())
    const repository = createCompanyRepository(fetchCsv, '/')
    await expect(repository.load()).rejects.toThrow(/HTTP 503/)
    expect(text).not.toHaveBeenCalled()
    expect((await repository.load()).byCin.size).toBe(600)
    expect(fetchCsv).toHaveBeenCalledTimes(2)
  })

  it('retries after network rejection', async () => {
    const fetchCsv = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Network unavailable'))
      .mockResolvedValueOnce(response())
    const repository = createCompanyRepository(fetchCsv)
    await expect(repository.load()).rejects.toThrow('Network unavailable')
    await expect(repository.load()).resolves.toHaveProperty('companies.length', 600)
  })

  it('rejects HTML returned with HTTP 200 and permits a later successful retry', async () => {
    const fetchCsv = vi
      .fn()
      .mockResolvedValueOnce(response('<html>fallback</html>'))
      .mockResolvedValueOnce(response())
    const repository = createCompanyRepository(fetchCsv)
    await expect(repository.load()).rejects.toThrow(/headers/)
    await expect(repository.load()).resolves.toHaveProperty('byCin.size', 600)
  })
})
