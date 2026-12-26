import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateMortgage, loanPresets } from '../src/domain/mortgage.ts'

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 0.00001, `${actual} differs from ${expected}`)
}

function checkSchedule(loan, rate, months) {
  assert.equal(loan.schedule.length, months)
  let balance = loan.principal
  let principal = 0, interest = 0, payments = 0
  for (const [index, row] of loan.schedule.entries()) {
    assert.equal(row.month, index + 1)
    close(row.interest, balance * rate / 1200)
    close(row.payment, loan.monthly)
    close(row.principal + row.interest, row.payment)
    assert.ok(row.principal > 0 && row.principal <= balance)
    close(row.balance, balance - row.principal)
    balance = row.balance
    principal += row.principal
    interest += row.interest
    payments += row.payment
  }
  assert.equal(balance, 0)
  close(principal, loan.principal)
  close(interest, loan.totalInterest)
  close(payments, loan.totalPayment)
}

test('default loan matches the audit and reconciles all 180 payments', () => {
  const loan = calculateMortgage(5000000, 1000000, 7.5, 15, true)
  close(loan.monthly, 37080.49440010924)
  close(loan.totalInterest, 2674488.99201966)
  assert.deepEqual(loan.schedule.slice(0, 2).map(row => [row.interest, row.principal, row.balance].map(Math.round)), [
    [25000, 12080, 3987920], [24924, 12156, 3975764],
  ])
  checkSchedule(loan, 7.5, 180)
})

test('each preset gives the expected payment in centavos', () => {
  const payments = Object.fromEntries(loanPresets.map(({ id, rate }) => [id, Math.round(calculateMortgage(5000000, 1000000, rate, 15, false).monthly * 100)]))
  assert.deepEqual(payments, { bank: 3708049, pagibig: 3484429, inhouse: 5326966 })
})

test('maximum term reconciles with and without interest', () => {
  for (const rate of [0, 7.5]) {
    const loan = calculateMortgage(5000000, 1000000, rate, 30, false)
    checkSchedule(loan, rate, 360)
    if (!rate) {
      assert.equal(loan.monthly, 4000000 / 360)
      assert.equal(loan.totalInterest, 0)
    }
  }
})

test('upfront fees do not affect the loan', () => {
  const loan = calculateMortgage(5000000, 1000000, 7.5, 15, true)
  close(loan.fees, 175000)
  assert.equal(loan.cashNeeded, 1175000)
  assert.deepEqual(calculateMortgage(5000000, 1000000, 7.5, 15, false), { ...loan, fees: 0, cashNeeded: 1000000 })
})

test('fully paid property has no loan or instalments', () => {
  const loan = calculateMortgage(5000000, 5000000, 7.5, 15, false)
  assert.equal(loan.monthly, 0)
  assert.equal(loan.totalPayment, 0)
  assert.equal(loan.totalInterest, 0)
  assert.deepEqual(loan.schedule, [])
})

test('rejects invalid inputs instead of clamping them', () => {
  for (const [index, values] of [[0, [0, -1, Infinity]], [1, [-1, 5000001, NaN]], [2, [-1, 51, NaN]], [3, [0, 1.5, 31, Infinity]]]) {
    for (const value of values) {
      const args = [5000000, 1000000, 7.5, 15, true]
      args[index] = value
      assert.throws(() => calculateMortgage(...args), RangeError)
    }
  }
})
