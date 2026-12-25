import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Highlight } from './Highlight'
import { formatCapital, formatDate } from './format'

describe('display formatting', () => {
  it('highlights only literal characters, preserving the original string', () => {
    const text = 'Bluepeak Infra Private Limited'
    const { container } = render(<Highlight text={text} query="Blupeak Inf" />)
    expect(container.textContent).toBe(text)
    expect([...container.querySelectorAll('mark')].map((el) => el.textContent)).toEqual(['Inf'])
  })

  it('never interprets field values or queries as HTML', () => {
    const text = '<script>alert(1)</script>'
    const { container } = render(<Highlight text={text} query="script" />)
    expect(container.textContent).toBe(text)
    expect(container.querySelector('script')).toBeNull()
  })

  it('keeps legal abbreviations from inventing highlighted characters', () => {
    const { container } = render(<Highlight text="Private Limited" query="Pvt Ltd" />)
    expect(container.querySelector('mark')).toBeNull()
  })

  it('formats capital with Indian grouping and no invented decimals', () => {
    expect(formatCapital(14200000)).toBe('₹1,42,00,000')
    expect(formatCapital(0)).toBe('₹0')
    expect(formatDate('2023-07-22')).toBe('22 Jul 2023')
  })
})
