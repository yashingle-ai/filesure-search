import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { parseCompaniesCsv } from './data/companies'
import type { CompanyDirectory } from './data/companies'
import { suppliedCsv } from './test/dataset'

describe('directory loading experience', () => {
  it('104: announces loading without a premature zero count', () => {
    render(<App load={() => new Promise<CompanyDirectory>(() => {})} />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading companies')
    expect(screen.queryByText(/0 companies/)).not.toBeInTheDocument()
  })

  it('107: announces the actual loaded count', async () => {
    render(<App load={async () => parseCompaniesCsv(suppliedCsv)} />)
    expect(await screen.findByRole('status', { name: 'Result count' })).toHaveTextContent(
      '600 companies found',
    )
    expect(screen.queryByText(/Loading companies/)).not.toBeInTheDocument()
  })

  it('105: reports failure and recovers through the accessible Retry button', async () => {
    const user = userEvent.setup()
    const error = new Error('CSV record 3: Duplicate CIN')
    const diagnostic = vi.spyOn(console, 'error').mockImplementation(() => {})
    const load = vi
      .fn()
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce(parseCompaniesCsv(suppliedCsv))
    render(<App load={load} />)
    expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t load the company list.')
    expect(screen.queryByText(/0 companies/)).not.toBeInTheDocument()
    expect(diagnostic).toHaveBeenCalledWith('Unable to load the company directory:', error)
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByRole('status', { name: 'Result count' })).toHaveTextContent(
      '600 companies found',
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(load).toHaveBeenCalledTimes(2)
  })
})

const directory = parseCompaniesCsv(suppliedCsv)
const loadDirectory = async () => directory
async function ready() {
  const user = userEvent.setup()
  render(<App load={loadDirectory} />)
  await screen.findByRole('status', { name: 'Result count' })
  return {
    user,
    query: screen.getByRole('searchbox', { name: 'Company name, former name or CIN' }),
  }
}
const count = () => screen.getByRole('status', { name: 'Result count' })

describe('search interface', () => {
  it('075/088/100: shows accessible controls, full count and ten results', async () => {
    await ready()
    expect(screen.getByLabelText('State')).toHaveValue('')
    expect(screen.getByLabelText('Status')).toHaveValue('')
    expect(count()).toHaveTextContent('600 companies found')
    expect(screen.getAllByRole('article')).toHaveLength(10)
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
  })

  it('017/062/057 corrected: ranks typo results, then applies the Active filter', async () => {
    const { user, query } = await ready()
    await user.type(query, 'Blupeak Inf')
    expect(count()).toHaveTextContent('3 companies found')
    expect(screen.getAllByRole('article')[0]).toHaveAttribute('data-cin', 'U86225WB2009PTC173706')
    expect(screen.getAllByText('Close spelling')).toHaveLength(3)
    expect(screen.queryByRole('navigation', { name: 'Results pagination' })).not.toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Status'), 'Active')
    expect(count()).toHaveTextContent('2 companies found')
    expect(
      screen.getAllByRole('article').every((el) => el.dataset.cin !== 'U86225WB2009PTC173706'),
    ).toBe(true)
  })

  it('027: explains a former-name match under its current heading', async () => {
    const { user, query } = await ready()
    await user.type(query, 'Everlin Foods')
    expect(count()).toHaveTextContent('1 company found')
    expect(
      screen.getByRole('heading', { name: 'Quillon Agro India Private Limited' }),
    ).toBeVisible()
    expect(screen.getByText('Matched former name')).toBeVisible()
    expect(screen.getByRole('article')).toHaveTextContent('Formerly Everline Foods Pvt Ltd')
  })

  it('063/103: clearing search preserves filters and restores input focus', async () => {
    const { user, query } = await ready()
    await user.selectOptions(screen.getByLabelText('State'), 'Delhi')
    await user.type(query, 'Chandika')
    await user.click(
      within(screen.getByRole('search')).getByRole('button', { name: 'Clear search' }),
    )
    expect(query).toHaveValue('')
    expect(query).toHaveFocus()
    expect(screen.getByLabelText('State')).toHaveValue('Delhi')
    expect(count()).toHaveTextContent('70 companies found')
  })

  it('061/090: exact CIN hidden by filters recovers without changing the query', async () => {
    const { user, query } = await ready()
    await user.selectOptions(screen.getByLabelText('State'), 'Delhi')
    await user.type(query, 'U63241UP2023PTC100000')
    expect(screen.getByRole('heading', { name: 'No matches with these filters.' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(query).toHaveValue('U63241UP2023PTC100000')
    expect(count()).toHaveTextContent('1 company found')
  })

  it('064: Reset all clears query and both filters', async () => {
    const { user, query } = await ready()
    await user.selectOptions(screen.getByLabelText('State'), 'Delhi')
    await user.selectOptions(screen.getByLabelText('Status'), 'Active')
    await user.type(query, 'xyzqwerty')
    await user.click(screen.getByRole('button', { name: 'Reset all' }))
    expect(query).toHaveValue('')
    expect(screen.getByLabelText('State')).toHaveValue('')
    expect(screen.getByLabelText('Status')).toHaveValue('')
    expect(count()).toHaveTextContent('600 companies found')
  })

  it('102: searching from page six resets to page one', async () => {
    const { user, query } = await ready()
    for (let i = 0; i < 5; i += 1) await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByLabelText('Page 6 of 60')).toBeVisible()
    await user.type(query, 'Bluepeak')
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(screen.getByRole('navigation')).toHaveTextContent('1–10')
  })

  it('079/081/083: invalid and long queries stay editable and cannot browse all records', async () => {
    const { query } = await ready()
    for (const value of ['!!!', '😀', 'x'.repeat(5000)]) {
      fireEvent.change(query, { target: { value } })
      expect(query).toHaveValue(value)
      expect(query).toHaveAttribute('aria-invalid', 'true')
      expect(screen.getByRole('alert')).toBeVisible()
      expect(screen.queryByRole('article')).not.toBeInTheDocument()
      expect(screen.queryByRole('status', { name: 'Result count' })).not.toBeInTheDocument()
    }
  })

  it('085/086: treats pasted HTML as text and uses only the latest input', async () => {
    const { query } = await ready()
    const value = '<img src=x onerror=alert(1)>'
    fireEvent.change(query, { target: { value } })
    expect(query).toHaveValue(value)
    expect(document.querySelector('img')).toBeNull()
    fireEvent.change(query, { target: { value: 'Blupeak Inf' } })
    fireEvent.change(query, { target: { value: '' } })
    expect(count()).toHaveTextContent('600 companies found')
  })

  it('087: replaces pasted newlines with spaces before the input strips them', async () => {
    const { user, query } = await ready()
    await user.click(query)
    await user.paste('Bluepeak\nInfra')
    expect(query).toHaveValue('Bluepeak Infra')
    expect(count()).toHaveTextContent('3 companies found')
  })

  it('024/095/097/098: hides absent former names and formats the reference record', async () => {
    const { user, query } = await ready()
    await user.type(query, 'U63241UP2023PTC100000')
    expect(screen.queryByText(/Formerly/)).not.toBeInTheDocument()
    expect(screen.getByText('₹1,42,00,000')).toBeVisible()
    expect(screen.getByText('22 Jul 2023')).toBeVisible()
  })

  it('copies the exact CIN and announces success', async () => {
    const { user, query } = await ready()
    const copy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    await user.type(query, 'U63241UP2023PTC100000')
    await user.click(screen.getByRole('button', { name: /Copy CIN for/ }))
    expect(copy).toHaveBeenCalledWith('U63241UP2023PTC100000')
    expect(screen.getByText('CIN copied')).toBeInTheDocument()
  })

  it('keeps the CIN visible and selectable when clipboard access fails', async () => {
    const { user, query } = await ready()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'))
    await user.type(query, 'U63241UP2023PTC100000')
    await user.click(screen.getByRole('button', { name: /Copy CIN for/ }))
    expect(await screen.findByText('Couldn’t copy. Select the CIN above to copy it.')).toBeVisible()
    expect(screen.getByRole('article')).toHaveTextContent('U63241UP2023PTC100000')
  })

  it('032/033: warns for near-complete CIN suggestions', async () => {
    const { user, query } = await ready()
    await user.type(query, 'U63241UP2023PTC10000')
    expect(screen.getByText('Possible CIN match. Verify the number.')).toBeVisible()
  })
})
