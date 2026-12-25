import { Download, FileCheck2 } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useCompanies } from './data/useCompanies'
import type { CompanyDirectory } from './data/companies'
import { createSearchIndex, search } from './search/search'
import { CompanyResult } from './components/CompanyResult'
import { Pagination, PAGE_SIZE } from './components/Pagination'
import { SearchControls } from './components/SearchControls'
import { SearchFeedback } from './components/SearchFeedback'

interface AppProps {
  load?: () => Promise<CompanyDirectory>
}
const EMPTY_CONTROLS = { query: '', state: '', status: '', page: 1 }

export default function App({ load }: AppProps) {
  const { state: loading, retry } = useCompanies(load)
  const [controls, setControls] = useState(EMPTY_CONTROLS)
  const inputRef = useRef<HTMLInputElement>(null)
  const directory = loading.status === 'ready' ? loading.directory : null
  const index = useMemo(() => (directory ? createSearchIndex(directory) : null), [directory])
  const result = useMemo(
    () => (index ? search(index, controls.query, controls.state, controls.status) : null),
    [index, controls.query, controls.state, controls.status],
  )
  const hasFilters = Boolean(controls.state || controls.status)
  const invalid = result?.reason === 'invalid' || result?.reason === 'too-long'
  const total = result?.hits.length ?? 0
  const visible =
    result?.hits.slice((controls.page - 1) * PAGE_SIZE, controls.page * PAGE_SIZE) ?? []
  const update = (field: 'query' | 'state' | 'status', value: string) =>
    setControls((current) => ({ ...current, [field]: value, page: 1 }))
  const clearSearch = () => {
    update('query', '')
    inputRef.current?.focus()
  }
  const clearFilters = () => {
    setControls((current) => ({ ...current, state: '', status: '', page: 1 }))
    inputRef.current?.focus()
  }
  const reset = () => {
    setControls(EMPTY_CONTROLS)
    inputRef.current?.focus()
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="page-container">
          <a className="brand" href={import.meta.env.BASE_URL} aria-label="FileSure home">
            <FileCheck2 size={27} strokeWidth={1.8} aria-hidden="true" />
            FileSure<span className="brand-period">.</span>
          </a>
          <span className="directory-label">Sample company directory</span>
        </div>
      </header>
      <main id="main" className="page-container" tabIndex={-1}>
        <div className="page-intro">
          <h1>Find a company</h1>
          <p className="intro">The name you remember. The company you’re looking for.</p>
        </div>
        <SearchControls
          query={controls.query}
          state={controls.state}
          status={controls.status}
          states={directory?.states ?? []}
          statuses={directory?.statuses ?? []}
          disabled={!directory}
          invalid={invalid}
          inputRef={inputRef}
          onQuery={(value) => update('query', value)}
          onState={(value) => update('state', value)}
          onStatus={(value) => update('status', value)}
          onClear={clearSearch}
        />
        <section className="results-section" aria-label="Search results">
          {result && !invalid && (
            <div className="results-toolbar">
              <p role="status" aria-label="Result count" aria-live="polite" aria-atomic="true">
                <strong>{total}</strong> {total === 1 ? 'company' : 'companies'} found
              </p>
              <div>
                {hasFilters && total > 0 && (
                  <button type="button" className="text-button" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
                {total > 0 && (
                  <span className="sort-label">
                    {controls.query.trim() ? 'Most relevant first' : 'Alphabetical order'}
                  </span>
                )}
              </div>
            </div>
          )}
          {visible.length > 0 ? (
            <>
              <ul className="result-list" aria-label="Matching companies">
                {visible.map((hit) => (
                  <li key={hit.company.cin}>
                    <CompanyResult hit={hit} query={controls.query} />
                  </li>
                ))}
              </ul>
              <Pagination
                page={controls.page}
                total={total}
                onPage={(page) => setControls((current) => ({ ...current, page }))}
              />
            </>
          ) : (
            <SearchFeedback
              reason={
                loading.status === 'ready' ? (result?.reason ?? 'no-matches') : loading.status
              }
              hasQuery={Boolean(controls.query)}
              hasFilters={hasFilters}
              onClearSearch={clearSearch}
              onClearFilters={clearFilters}
              onReset={reset}
              onRetry={retry}
            />
          )}
        </section>
      </main>
      <footer className="site-footer">
        <div className="page-container">
          <p>Fictional company data for this sample directory.</p>
          <a href={`${import.meta.env.BASE_URL}companies.csv`} download>
            <Download size={15} aria-hidden="true" />
            Download company list
          </a>
        </div>
      </footer>
    </>
  )
}
