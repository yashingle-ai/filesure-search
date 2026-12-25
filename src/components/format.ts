const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const capitalFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
export const formatDate = (date: string) => dateFormatter.format(new Date(`${date}T00:00:00Z`))
export const formatCapital = (capital: number) => `₹${capitalFormatter.format(capital)}`
