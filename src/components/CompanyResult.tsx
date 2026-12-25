import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SearchHit } from '../search/search'
import { Highlight } from './Highlight'
import { formatCapital, formatDate } from './format'

export function CompanyResult({ hit, query }: { hit: SearchHit; query: string }) {
  const { company } = hit
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (copyState !== 'copied') return
    const timeout = window.setTimeout(() => setCopyState('idle'), 2200)
    return () => window.clearTimeout(timeout)
  }, [copyState])

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(company.cin)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <article
      className="company-card"
      aria-labelledby={`name-${company.cin}`}
      data-cin={company.cin}
    >
      <div className="company-identity">
        <h2 id={`name-${company.cin}`}>
          <Highlight text={company.name} query={query} />
        </h2>
        {company.oldName && (
          <p className={`former-name ${hit.matchedField === 'oldName' ? 'former-match' : ''}`}>
            Formerly <Highlight text={company.oldName} query={query} />
          </p>
        )}
        <div className="cin-line">
          <code>
            <Highlight text={company.cin} query={query} />
          </code>
          <button
            type="button"
            className="copy-button"
            onClick={() => {
              void copy()
            }}
            aria-label={`Copy CIN for ${company.name} (${company.cin})`}
          >
            {copyState === 'copied' ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
            {copyState === 'copied' ? 'Copied' : 'Copy CIN'}
          </button>
        </div>
        {hit.matchedField === 'oldName' && <p className="match-note">Matched former name</p>}
        {(hit.matchKind === 'typo' || hit.matchKind === 'spacing') && (
          <p className="match-note">Close spelling</p>
        )}
        {hit.verifyCin && <p className="cin-warning">Possible CIN match. Verify the number.</p>}
        <span role="status" className={copyState === 'failed' ? 'copy-feedback' : 'sr-only'}>
          {copyState === 'copied'
            ? 'CIN copied'
            : copyState === 'failed'
              ? 'Couldn’t copy. Select the CIN above to copy it.'
              : ''}
        </span>
      </div>
      <div className="company-location">
        <span className="metadata-label">State</span>
        <p>{company.state}</p>
        <span
          className={`status-badge status-${company.status.toLowerCase().replaceAll(' ', '-')}`}
        >
          {company.status}
        </span>
      </div>
      <dl className="company-details">
        <div>
          <dt>Incorporated</dt>
          <dd>
            <time dateTime={company.incorporated}>{formatDate(company.incorporated)}</time>
          </dd>
        </div>
        <div>
          <dt>Paid-up capital</dt>
          <dd>{formatCapital(company.paidUpCapitalInr)}</dd>
        </div>
      </dl>
    </article>
  )
}
