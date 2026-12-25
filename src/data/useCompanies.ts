import { useEffect, useState } from 'react'
import { loadCompanies } from './companies'
import type { CompanyDirectory } from './companies'

type LoadState =
  { status: 'loading' } | { status: 'ready'; directory: CompanyDirectory } | { status: 'error' }

export function useCompanies(load: () => Promise<CompanyDirectory> = loadCompanies) {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    void load().then(
      (directory) => {
        if (active) setState({ status: 'ready', directory })
      },
      (error: unknown) => {
        if (!active) return
        console.error('Unable to load the company directory:', error)
        setState({ status: 'error' })
      },
    )
    return () => {
      active = false
    }
  }, [attempt, load])

  const retry = () => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }
  return { state, retry }
}
