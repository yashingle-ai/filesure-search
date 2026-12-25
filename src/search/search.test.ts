// @vitest-environment node
import { describe, expect, it } from 'vitest'
import Papa from 'papaparse'
import { parseCompaniesCsv } from '../data/companies'
import { csvWith, suppliedCsv, suppliedRows } from '../test/dataset'
import { allowedEdits, editDistance } from './distance'
import { normalizeName, normalizePaste, prepareName } from './normalize'
import { scoreName } from './rank'
import { createSearchIndex, search } from './search'

const directory = parseCompaniesCsv(suppliedCsv)
const index = createSearchIndex(directory)
const ids = (query: string, state = '', status = '') =>
  search(index, query, state, status).hits.map((hit) => hit.company.cin)
const scores = (query: string) => search(index, query).hits.map((hit) => hit.score)
const reference = 'U63241UP2023PTC100000'
const infra = ['U86225WB2009PTC173706', 'U26441RJ1988PLC100137', 'U20298TN2003PTC150690']

describe('names and ranking against the actual dataset', () => {
  it.each([
    { id: '001', query: 'Chandika Textiles Private Limited', expected: [100, 100, 100, 93, 93] },
    { id: '002', query: 'Chandika Textiles', expected: [95, 95, 95, 90, 90] },
    { id: '005', query: 'Chand Tex', expected: [87, 87, 87, 82, 82] },
    { id: '008', query: 'Infra Bluepeak', expected: [85, 80, 80] },
    { id: '009', query: 'Bluepeak India', expected: Array<number>(9).fill(85) },
    { id: '015', query: 'Chandka Textils', expected: [85, 85, 85, 80, 80] },
    { id: '017', query: 'Blupeak Inf', expected: [86, 81, 81] },
    { id: '018', query: 'BluepeakInfra', expected: [70, 70, 70] },
    { id: '019', query: 'Blue peak Infra', expected: [70, 70, 70] },
    { id: '021', query: 'Everline Foods Pvt Ltd', expected: [99] },
    { id: '023', query: 'Everlin Foods', expected: [90] },
    { id: '025', query: 'Lotusfield Healthcare Pvt Ltd', expected: [100, 99, 99] },
    { id: '026', query: 'Quillon Agro Private Limited', expected: [100, 100, 99, 93, 93] },
    {
      id: '037',
      query: 'Manthan Logistics Private Limited',
      expected: [100, 100, 100, 100, 100, 95, 93],
    },
    { id: '040', query: 'Bluepeak Infra', expected: [95, 90, 90] },
    { id: '042', query: 'Chandika Textiles Pvt Ltd', expected: [100, 100, 100, 93, 93] },
  ])('$id: $query has the documented score sequence', ({ query, expected }) => {
    const actual = scores(query)
    expect(actual).toHaveLength(expected.length)
    actual.forEach((score, i) => expect(score).toBeCloseTo(expected[i]!, 10))
  })

  it.each(['Bluepeak Infra', 'Blupeak Inf', 'Infra Bluepeak'])(
    'returns the expected CIN order for %s',
    (query) => {
      expect(ids(query)).toEqual(infra)
    },
  )

  it.each(['Chandika', 'Chandik', 'Chandka', 'Chandiika', 'Chandeka'])(
    '003/004/011–013: %s finds the Chandika reference',
    (query) => {
      expect(ids(query)).toContain(reference)
    },
  )

  it.each(['CHANDIKA', 'cHaNdIkA', ' Chandika', 'Chandika ', 'Ｃｈａｎｄｉｋａ'])(
    '006/007/045/046: %s preserves the lowercase ordering',
    (query) => {
      expect(ids(query)).toEqual(ids('chandika'))
    },
  )

  it.each(['Bluepeak    Infra', 'Bluepeak-Infra', 'Bluepeak\nInfra'])(
    '047/051/087: normalizes %j',
    (query) => {
      expect(ids(query)).toEqual(infra)
    },
  )

  it('014: adjacent swapped letters are accepted', () => {
    expect(ids('Bluepaek')).toContain(infra[0])
  })

  it('016: a substitution in Infra retains exactly the Infra companies', () => {
    expect(ids('Bluepeak Infre')).toEqual(infra)
  })

  it('010/048/049: legal-only queries remain broad and equivalent', () => {
    expect(ids('Private Limited').length).toBeGreaterThan(10)
    expect(ids('Pvt Ltd')).toEqual(ids('Private Limited'))
    expect(ids('Pvt. Ltd.')).toEqual(ids('Private Limited'))
    expect(ids('Limited')).toHaveLength(600)
    expect(ids('Private')).toEqual(ids('Private Limited'))
  })

  it('022/027: former-name search retains the registered identity and match reason', () => {
    const hit = search(index, 'Everline').hits.find(
      (hit) => hit.company.cin === 'U91543WB1991PTC100411',
    )!
    expect(hit.matchedField).toBe('oldName')
    expect(hit.company.name).toBe('Quillon Agro India Private Limited')
    expect(hit.company.oldName).toBe('Everline Foods Pvt Ltd')
  })

  it('041/065: exact legal form leads less exact variants', () => {
    const hit = search(index, 'Bluepeak Infra India Limited').hits[0]!
    expect(hit.company.cin).toBe(infra[1])
    expect(hit.score).toBe(100)
  })

  it('043: a record matching both fields appears only once with its strongest reason', () => {
    const result = search(index, 'Harbourly')
    expect(new Set(result.hits.map((hit) => hit.company.cin)).size).toBe(result.hits.length)
    const localIndex = createSearchIndex(
      parseCompaniesCsv(csvWith({ old_name: 'Chandika Textiles Private Limited' })),
    )
    const hits = search(localIndex, 'Chandika Textiles Private Limited').hits
    expect(hits).toHaveLength(1)
    expect(hits[0]).toMatchObject({ matchedField: 'name', score: 100 })
  })

  it('044/073: equal exact names sort by state and then CIN', () => {
    expect(ids('Manthan Logistics Private Limited').slice(0, 5)).toEqual([
      'U41667KA1994PTC104110',
      'U36240MH2012PTC125756',
      'U10578RJ2006PTC147813',
      'U16488TG1997PTC100685',
      'U98736TG2000PTC157129',
    ])
  })

  it('050: parentheses preserve India as a meaningful word', () => {
    expect(ids('Westbrooke Foods (India)')).toEqual(ids('Westbrooke Foods India'))
    expect(prepareName('Westbrooke Foods (India) Pvt. Ltd.').core).toEqual([
      'westbrooke',
      'foods',
      'india',
    ])
  })

  it('052: repeated words do not inflate scores or change rank', () => {
    expect(search(index, 'Bluepeak Bluepeak')).toEqual(search(index, 'Bluepeak'))
  })

  it('066/067: exact scores are 100 for current names and 99 for former names', () => {
    expect(
      scoreName(
        prepareName('Chandika Textiles Pvt Ltd'),
        prepareName('Chandika Textiles Private Limited'),
      )?.score,
    ).toBe(100)
    const old = search(index, 'Quillon Agro Private Limited').hits[2]!
    expect(old).toMatchObject({ matchedField: 'oldName', score: 99 })
    expect(old.company.name).toBe('Westbrooke Foods (India) Private Limited')
  })

  it('068/070: all meaningful query words must match the same field', () => {
    expect(
      ids('Bluepeak Infra').every((cin) => directory.byCin.get(cin)!.name.includes('Infra')),
    ).toBe(true)
    expect(
      search(index, 'Chandika Pvt Ltd').hits.every(
        (hit) => hit.company.name.includes('Chandika') || hit.company.oldName?.includes('Chandika'),
      ),
    ).toBe(true)
    expect(ids('Manthan Electricals')).not.toContain('U16488TG1997PTC100685')
  })

  it('does not reuse one candidate word to satisfy two different query words', () => {
    expect(
      scoreName(prepareName('Blue Bluepeak'), prepareName('Bluepeak Infra Private Limited')),
    ).toBeNull()
  })

  it('069: reversing the words removes ten order points', () => {
    scores('Bluepeak Infra').forEach((score, i) =>
      expect(score - scores('Infra Bluepeak')[i]!).toBe(10),
    )
  })

  it('074: repeated calls return identical CIN sequences', () => {
    expect(ids('Chandka Textils')).toEqual(ids('Chandka Textils'))
  })

  it('supports the unfinished full-name prefix fallback', () => {
    expect(ids('Bluepeak Infra Pri')).toEqual([infra[0]])
    expect(scores('Bluepeak Infra Pri')).toEqual([70])
  })
})

describe('CIN identity and approximate numbers', () => {
  it.each([
    reference,
    reference.toLowerCase(),
    'U63241 UP 2023 PTC 100000',
    'U63241-UP-2023-PTC-100000',
  ])('028/029/034: exact normalization for %s', (query) => {
    expect(ids(query)).toEqual([reference])
    expect(search(index, query).hits[0]).toMatchObject({
      score: 100,
      matchKind: 'exact',
      verifyCin: false,
    })
  })

  it.each([
    { query: 'U63241UP', score: 95 },
    { query: '100000', score: 90 },
    { query: reference.slice(0, -1), score: 95 },
    { query: 'U63241UP2023PTC100001', score: 85 },
    { query: reference.slice(0, 5) + reference.slice(6), score: 85 },
    { query: reference.slice(0, 5) + 'X' + reference.slice(5), score: 85 },
    { query: 'U36241UP2023PTC100000', score: 85 },
  ])('030–033: fragment or one edit $query scores $score', ({ query, score }) => {
    const result = search(index, query)
    expect(result.hits.find((hit) => hit.company.cin === reference)).toMatchObject({
      score,
      verifyCin: query.length >= 20,
    })
  })

  it('035: unrelated numbers have no suggestions', () => {
    expect(ids('X99999XX9999XXX999999')).toEqual([])
  })

  it('036/061: exact identity is resolved globally and cannot be replaced under conflicting filters', () => {
    expect(ids(reference)).toEqual([reference])
    expect(search(index, reference, 'Delhi')).toEqual({ hits: [], reason: 'filtered-out' })
    expect(search(index, reference, '', 'Active')).toEqual({ hits: [], reason: 'filtered-out' })
  })

  it('036 fixture: suppresses a one-character CIN alternative even when only that alternative fits the filter', () => {
    // Two supplied records copied in memory; only the second test CIN is changed.
    const similarCin = 'U63241UP2023PTC100001'
    const fixture = createSearchIndex(
      parseCompaniesCsv(
        Papa.unparse([suppliedRows[0], { ...suppliedRows[1], company_number: similarCin }]),
      ),
    )
    expect(search(fixture, reference).hits.map((hit) => hit.company.cin)).toEqual([reference])
    expect(search(fixture, reference, 'Rajasthan')).toEqual({ hits: [], reason: 'filtered-out' })
    expect(search(fixture, similarCin).hits.map((hit) => hit.company.cin)).toEqual([similarCin])
  })

  it('080: finds the second supplied company by its numeric fragment', () => {
    expect(ids('100137')).toEqual(['U26441RJ1988PLC100137'])
  })

  it('never fuzzy-matches a short numeric fragment or punctuation in a number', () => {
    expect(ids('U63241UX')).toEqual([])
    expect(search(index, 'U63241?UP2023PTC100000').reason).toBe('invalid')
  })

  it('a lone U stays on the name path', () => {
    const hits = search(index, 'U').hits
    expect(hits.length).toBeLessThan(600)
    expect(hits.every((hit) => hit.matchedField !== 'cin')).toBe(true)
  })
})

describe('filters and browse mode', () => {
  it.each([
    { query: '', state: 'Delhi', status: '', count: 70 },
    { query: '', state: '', status: 'Active', count: 339 },
    { query: '', state: 'Delhi', status: 'Active', count: 42 },
    { query: 'Manthan Logistics', state: 'Telangana', status: '', count: 2 },
    { query: 'Manthan Logistics', state: 'Telangana', status: 'Active', count: 2 },
    { query: 'Bluepeak Infra', state: 'Rajasthan', status: '', count: 1 },
    { query: 'Bluepeak Infra', state: '', status: 'Active', count: 2 },
    { query: 'Blupeak Inf', state: 'Rajasthan', status: '', count: 1 },
    { query: 'Everline Foods', state: 'West Bengal', status: '', count: 1 },
  ])('038/039/053–060: $query + $state + $status = $count', ({ query, state, status, count }) => {
    const hits = search(index, query, state, status).hits
    expect(hits).toHaveLength(count)
    expect(new Set(hits.map((hit) => hit.company.cin)).size).toBe(count)
  })

  it('057 corrected: returns exactly the two Active Infra CINs', () => {
    expect(ids('Bluepeak Infra', '', 'Active')).toEqual(infra.slice(1))
  })

  it('058: both Telangana twins remain identifiable', () => {
    expect(ids('Manthan Logistics', 'Telangana', 'Active')).toEqual([
      'U16488TG1997PTC100685',
      'U98736TG2000PTC157129',
    ])
  })

  it('064/075/076: empty and whitespace queries browse all 600 records', () => {
    expect(ids('')).toHaveLength(600)
    expect(ids('   \n\t')).toEqual(ids(''))
    expect(search(index, '').reason).toBe('browse')
    expect(ids('')[0]).toBe(directory.companies[0]?.cin)
  })

  it('distinguishes filter-hidden results from genuinely unrelated queries', () => {
    expect(search(index, 'Bluepeak Infra', 'Delhi').reason).toBe('filtered-out')
    expect(search(index, 'xyzqwerty', 'Delhi').reason).toBe('no-matches')
  })

  it('does not turn a typed state name into an implicit filter', () => {
    expect(ids('Delhi')).toEqual([])
    expect(ids('', 'Delhi')).toHaveLength(70)
  })
})

describe('unusual input and distance boundaries', () => {
  it.each(['xyzqwerty', 'zqwxtr', 'random unrelated words', 'zzzzzzzz'])(
    '020/072/082/084: rejects unrelated input %s',
    (query) => {
      expect(search(index, query)).toEqual({ hits: [], reason: 'no-matches' })
    },
  )

  it.each(['!!!', '😀', '---', '\u200b'])(
    '079/081: nonempty symbols %s never become browse mode',
    (query) => {
      expect(search(index, query)).toEqual({ hits: [], reason: 'invalid' })
    },
  )

  it.each(['B', 'Bl'])('077/078: short query %s finds literal prefixes only', (query) => {
    expect(ids(query)).toContain(infra[0])
    expect(search(index, query).hits.every((hit) => hit.matchKind !== 'typo')).toBe(true)
  })

  it('071: no edit allowance for one to three letters; one for four to seven; two thereafter', () => {
    expect(['B', 'Bl', 'Blu', 'Blue', 'Blupeak', 'Bluepeak'].map(allowedEdits)).toEqual([
      0, 0, 0, 1, 1, 2,
    ])
    expect(scoreName(prepareName('Bx'), prepareName('Bluepeak Infra Private Limited'))).toBeNull()
  })

  it('083: handles 5000-character input and the exact 120/121 code-point boundary', () => {
    expect(search(index, 'x'.repeat(5000))).toEqual({ hits: [], reason: 'too-long' })
    expect(search(index, 'x'.repeat(120)).reason).toBe('no-matches')
    expect(search(index, 'x'.repeat(121)).reason).toBe('too-long')
    expect(search(index, '😀'.repeat(120)).reason).toBe('invalid')
    expect(search(index, '😀'.repeat(121)).reason).toBe('too-long')
    expect(search(index, ` ${'x'.repeat(120)} `).reason).toBe('no-matches')
  })

  it('normalization preserves original input and joins pasted lines with a separator', () => {
    expect(normalizePaste('Bluepeak\r\nInfra')).toBe('Bluepeak Infra')
    expect(normalizeName(' BLUEPEAK Infra Pvt. LTD. ')).toBe('bluepeak infra private limited')
  })

  it.each([
    { a: '', b: 'infra', d: 5 },
    { a: 'infra', b: 'infra', d: 0 },
    { a: 'blupeak', b: 'bluepeak', d: 1 },
    { a: 'bluepaek', b: 'bluepeak', d: 1 },
    { a: 'chandiika', b: 'chandika', d: 1 },
    { a: 'infre', b: 'infra', d: 1 },
    { a: 'CA', b: 'ABC', d: 3 },
  ])('distance $a -> $b = $d (restricted OSA)', ({ a, b, d }) => {
    expect(editDistance(a, b)).toBe(d)
  })
})
