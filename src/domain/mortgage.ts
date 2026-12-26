export const loanPresets = [
  { id: 'bank', label: 'Bank Loan', rate: 7.5 },
  { id: 'pagibig', label: 'Pag-IBIG', rate: 6.5 },
  { id: 'inhouse', label: 'In-House', rate: 14 },
]

export function calculateMortgage(price: number, down: number, rate: number, years: number, includeFees: boolean) {
  if (!Number.isSafeInteger(price) || price <= 0) throw new RangeError('Enter a positive price in whole pesos.')
  if (!Number.isSafeInteger(down) || down < 0 || down > price) throw new RangeError('Down payment must be between zero and the property price.')
  if (!Number.isFinite(rate) || rate < 0 || rate > 50) throw new RangeError('Enter an annual rate from 0% to 50%.')
  if (!Number.isInteger(years) || years < 1 || years > 30) throw new RangeError('Enter a term of 1 to 30 years.')

  const principal = price - down
  const months = years * 12
  const monthlyRate = rate / 1200
  const monthly = monthlyRate === 0 ? principal / months : principal * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate))
  const fees = includeFees ? price * 0.035 : 0
  const schedule = []
  let balance = principal
  let totalInterest = 0

  // Round only for display. The last instalment clears any floating-point remainder.
  for (let month = 1; month <= months && balance > 0; month++) {
    const interest = balance * monthlyRate
    const paid = month === months ? balance : Math.min(monthly - interest, balance)
    balance -= paid
    totalInterest += interest
    schedule.push({ month, principal: paid, interest, payment: paid + interest, balance })
  }

  return { principal, monthly, totalInterest, totalPayment: principal + totalInterest, fees, cashNeeded: down + fees, schedule }
}
