import { ChevronDown, Search, X } from 'lucide-react'
import type { RefObject } from 'react'
import { normalizePaste } from '../search/normalize'

interface SearchControlsProps {
  query: string
  state: string
  status: string
  states: readonly string[]
  statuses: readonly string[]
  disabled: boolean
  invalid: boolean
  inputRef: RefObject<HTMLInputElement | null>
  onQuery: (value: string) => void
  onState: (value: string) => void
  onStatus: (value: string) => void
  onClear: () => void
}

export function SearchControls({ inputRef, ...props }: SearchControlsProps) {
  return (
    <form className="search-panel" role="search" onSubmit={(event) => event.preventDefault()}>
      <div className="controls-grid">
        <div className="query-control">
          <label htmlFor="company-query">Company name, former name or CIN</label>
          <div className="input-wrap">
            <Search aria-hidden="true" size={20} className="search-icon" />
            <input
              id="company-query"
              ref={inputRef}
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Try a company name or CIN"
              value={props.query}
              disabled={props.disabled}
              aria-invalid={props.invalid}
              aria-describedby={props.invalid ? 'search-feedback' : undefined}
              onChange={(event) => props.onQuery(event.target.value)}
              onPaste={(event) => {
                const pasted = event.clipboardData.getData('text')
                if (/[\r\n]/.test(pasted)) {
                  event.preventDefault()
                  const input = event.currentTarget
                  const start = input.selectionStart ?? props.query.length
                  const end = input.selectionEnd ?? props.query.length
                  props.onQuery(
                    props.query.slice(0, start) + normalizePaste(pasted) + props.query.slice(end),
                  )
                }
              }}
            />
            {props.query && (
              <button
                type="button"
                className="clear-query"
                aria-label="Clear search"
                onClick={props.onClear}
                disabled={props.disabled}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <div className="select-control">
          <label htmlFor="company-state">State</label>
          <div className="select-wrap">
            <select
              id="company-state"
              value={props.state}
              onChange={(event) => props.onState(event.target.value)}
              disabled={props.disabled}
            >
              <option value="">All states</option>
              {props.states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </div>
        </div>
        <div className="select-control">
          <label htmlFor="company-status">Status</label>
          <div className="select-wrap">
            <select
              id="company-status"
              value={props.status}
              onChange={(event) => props.onStatus(event.target.value)}
              disabled={props.disabled}
            >
              <option value="">All statuses</option>
              {props.statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="search-examples">
        <span>Try searching</span>
        {['Blupeak Inf', 'Everlin Foods'].map((query) => (
          <button
            type="button"
            className="example-query"
            key={query}
            disabled={props.disabled}
            onClick={() => {
              props.onQuery(query)
              inputRef.current?.focus()
            }}
          >
            {query}
          </button>
        ))}
      </div>
    </form>
  )
}
