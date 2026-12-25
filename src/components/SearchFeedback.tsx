import { CircleAlert, LoaderCircle, SearchX } from 'lucide-react'
import type { SearchReason } from '../search/search'

interface FeedbackProps {
  reason: SearchReason | 'loading' | 'error'
  hasQuery: boolean
  hasFilters: boolean
  onClearSearch: () => void
  onClearFilters: () => void
  onReset: () => void
  onRetry: () => void
}

export function SearchFeedback(props: FeedbackProps) {
  if (props.reason === 'loading')
    return (
      <div className="feedback loading-feedback" role="status">
        <LoaderCircle className="loading-icon" size={24} aria-hidden="true" />
        <p>Loading companies…</p>
      </div>
    )
  if (props.reason === 'error')
    return (
      <div className="feedback" role="alert">
        <CircleAlert className="feedback-icon" size={28} aria-hidden="true" />
        <h2>We couldn’t load the company list.</h2>
        <p>Check your connection and try again.</p>
        <button type="button" onClick={props.onRetry}>
          Retry
        </button>
      </div>
    )
  const invalid = props.reason === 'invalid' || props.reason === 'too-long'
  const title =
    props.reason === 'filtered-out'
      ? 'No matches with these filters.'
      : props.reason === 'invalid'
        ? 'Enter letters or numbers to search.'
        : props.reason === 'too-long'
          ? 'Your search is a little too long.'
          : 'No companies found.'
  const detail =
    props.reason === 'filtered-out'
      ? 'Try clearing the filters to see matching companies.'
      : props.reason === 'too-long'
        ? 'Shorten your query to 120 characters or fewer. You can edit it above.'
        : props.reason === 'invalid'
          ? 'Try a company name, former name or a CIN. For a CIN, use letters and numbers; spaces and hyphens are okay.'
          : 'Try fewer words, a former name or a CIN.'

  return (
    <div id="search-feedback" className="feedback" role={invalid ? 'alert' : undefined}>
      <SearchX className="feedback-icon" size={28} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{detail}</p>
      <div className="feedback-actions">
        {props.reason === 'filtered-out' ? (
          <button type="button" onClick={props.onClearFilters}>
            Clear filters
          </button>
        ) : (
          props.hasQuery && (
            <button type="button" onClick={props.onClearSearch}>
              Clear search
            </button>
          )
        )}
        {props.hasQuery && props.hasFilters && (
          <button type="button" className="secondary-button" onClick={props.onReset}>
            Reset all
          </button>
        )}
      </div>
    </div>
  )
}
