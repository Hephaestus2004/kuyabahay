import { useState } from 'react'
import { formatPeso } from '../domain/listings'
import { calculateMortgage, loanPresets } from '../domain/mortgage'
import { Icon } from './Icon'
import { PageShell } from './pages'

export function CalculatorPage() {
  const [preset, setPreset] = useState(loanPresets[0])
  const [rate, setRate] = useState(String(preset.rate))
  const [price, setPrice] = useState('5000000')
  const [down, setDown] = useState('1000000')
  const [years, setYears] = useState(15)
  const [includeFees, setIncludeFees] = useState(true)
  const [result, setResult] = useState<ReturnType<typeof calculateMortgage> | null>(null)
  const excessDown = price !== '' && Number(down) > Number(price)

  return <PageShell title="Mortgage calculator" description="Estimate monthly payments with Philippines-focused loan presets. Preset rates are examples, not lender quotes. Confirm rates, taxes and fees with your lender.">
    <section className="calculator-layout">
      <form className="calculator-form" onChange={() => setResult(null)} onSubmit={(event) => {
        event.preventDefault()
        setResult(calculateMortgage(Number(price), Number(down), Number(rate), years, includeFees))
      }}>
        <div className="calculator-form-heading">
          <h2>Loan details</h2>
          <span className="calculator-required">* Required</span>
        </div>
        <label htmlFor="calculator-price">Property price (₱) *
          <input id="calculator-price" type="number" value={price} onChange={event => setPrice(event.target.value)} min="100000" max={Number.MAX_SAFE_INTEGER} step="1" required />
        </label>
        <div className="calculator-field-with-note">
          <label htmlFor="calculator-down">Down payment (₱) *
            <input id="calculator-down" type="number" value={down} onChange={event => setDown(event.target.value)} min="0" max={price} step="1" required aria-invalid={excessDown} aria-describedby="calculator-down-note" />
          </label>
          <span id="calculator-down-note" aria-live="polite">{excessDown ? 'Down payment cannot exceed the property price.' : 'Usually 10–30% of the property price.'}</span>
        </div>
        <fieldset className="calculator-loan-types">
          <legend>Loan type</legend>
          <div className="loan-type-options">{loanPresets.map(option =>
            <button key={option.id} type="button" className={preset === option ? 'loan-type is-selected' : 'loan-type'} aria-pressed={preset === option} onClick={() => {
              setPreset(option)
              setRate(String(option.rate))
              setResult(null)
            }}><strong>{option.label}</strong><span>{option.rate}% example</span></button>
          )}</div>
        </fieldset>
        <div className="calculator-two-fields">
          <label htmlFor="calculator-term">Loan term *
            <select id="calculator-term" value={years} onChange={event => setYears(Number(event.target.value))}>
              {[5, 10, 15, 20, 25, 30].map(year => <option key={year} value={year}>{year} years</option>)}
            </select>
          </label>
          <label htmlFor="calculator-rate">Interest rate (%) *
            <input id="calculator-rate" type="number" value={rate} onChange={event => setRate(event.target.value)} min="0" max="50" step="0.01" required />
          </label>
        </div>
        <label className="calculator-check">
          <input type="checkbox" checked={includeFees} onChange={event => setIncludeFees(event.target.checked)} />
          <span>Include taxes and fees <small>Assume 3.5% of the property price, paid upfront and not financed.</small></span>
        </label>
        <button className="button button-primary" type="submit">Calculate payment <Icon name="arrow" size={16} /></button>
      </form>
      <aside className="calculator-result" aria-live="polite">
        <p className="section-kicker">Your estimated monthly payment</p>
        <strong>{result ? formatPeso(result.monthly) : '—'}</strong>
        <span>{result ? 'per month' : 'Calculate payment to see your estimate.'}</span>
        {result && <dl>
          <div><dt>Loan amount</dt><dd>{formatPeso(result.principal)}</dd></div>
          <div><dt>Interest rate</dt><dd>{Number(rate).toFixed(2)}%</dd></div>
          <div><dt>Loan term</dt><dd>{years} yrs</dd></div>
          <div><dt>Estimated total interest</dt><dd>{formatPeso(result.totalInterest)}</dd></div>
        </dl>}
        <div className="calculator-note">Illustrative estimate only. Lender rates, approval, and fees vary.</div>
      </aside>
    </section>
    {result && <section className="calculator-breakdown">
      <div className="breakdown-heading">
        <h2>Payment breakdown</h2>
        <p>{result.principal ? `Based on a ${Number(rate).toFixed(2)}% fixed annual rate over ${years} years.` : 'Your down payment covers the full price. No loan is needed.'}</p>
      </div>
      <div className="breakdown-stats">
        <div><span>Principal loan</span><strong>{formatPeso(result.principal)}</strong></div>
        <div><span>Total interest</span><strong>{formatPeso(result.totalInterest)}</strong></div>
        <div><span>Total loan payments</span><strong>{formatPeso(result.totalPayment)}</strong></div>
        <div><span>Cash needed upfront</span><strong>{formatPeso(result.cashNeeded)}</strong>{includeFees && <small>Includes {formatPeso(result.fees)} in estimated fees</small>}</div>
      </div>
      {result.principal > 0 && <div className="amortization">
        <div className="amortization-heading"><h3>First 12 monthly payments</h3><span>Amounts rounded to the nearest peso</span></div>
        <div className="amortization-table-wrap"><table>
          <thead><tr><th>Month</th><th>Principal</th><th>Interest</th><th>Payment</th><th>Balance</th></tr></thead>
          <tbody>{result.schedule.slice(0, 12).map(row => <tr key={row.month}>
            <td>{row.month}</td><td>{formatPeso(row.principal)}</td><td>{formatPeso(row.interest)}</td><td>{formatPeso(row.payment)}</td><td>{formatPeso(row.balance)}</td>
          </tr>)}</tbody>
        </table></div>
      </div>}
    </section>}
  </PageShell>
}
