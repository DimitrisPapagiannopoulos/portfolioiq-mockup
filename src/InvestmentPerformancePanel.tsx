import type { IllustrativePerformance } from './investmentPerformance'

type InvestmentPerformanceProps = {
  results: IllustrativePerformance
  initialInvestment: number
  monthlyContribution: number
  riskTolerance: string
  horizon: string
  formatCurrency: (amount: number) => string
  idPrefix: string
}

function InvestmentPerformance({
  results,
  initialInvestment,
  monthlyContribution,
  riskTolerance,
  horizon,
  formatCurrency,
  idPrefix,
}: InvestmentPerformanceProps) {
  const initialBarWidth =
    results.estimatedFinalValue > 0
      ? Math.min((initialInvestment / results.estimatedFinalValue) * 100, 100)
      : 0

  return (
    <section className="investment-performance" aria-labelledby={`${idPrefix}-title`}>
      <div className="investment-performance-heading">
        <div>
          <p className="eyebrow">ΕΝΔΕΙΚΤΙΚΗ ΠΡΟΣΟΜΟΙΩΣΗ</p>
          <h2 id={`${idPrefix}-title`}>Απόδοση Επένδυσης (ROI)</h2>
          <p>Ενεργό σενάριο: ανοχή κινδύνου {riskTolerance}, ορίζοντας {horizon} και η αντίστοιχη ενδεικτική κατανομή.</p>
        </div>
        <span className="performance-roi-badge">ROI {results.roiPercent.toFixed(1)}%</span>
      </div>

      <div className="performance-highlight-grid">
        <article className="performance-final-card">
          <span>Εκτιμώμενο Τελικό Ποσό</span>
          <strong>{formatCurrency(results.estimatedFinalValue)}</strong>
          <small>Ενδεικτική αξία στο τέλος του επιλεγμένου ορίζοντα</small>
        </article>
        <div className="performance-chart-card" role="img" aria-label={`Σύγκριση αρχικού ποσού ${formatCurrency(initialInvestment)} με εκτιμώμενο τελικό ποσό ${formatCurrency(results.estimatedFinalValue)}`}>
          <div className="performance-chart-heading">
            <strong>Αρχικό ποσό και τελική εκτίμηση</strong>
            <span>Ενδεικτική σύγκριση</span>
          </div>
          <div className="performance-bar-row">
            <span>Αρχικό ποσό</span>
            <div className="performance-bar-track">
              <span className="performance-bar-initial" style={{ width: `${initialBarWidth}%` }} />
            </div>
            <strong>{formatCurrency(initialInvestment)}</strong>
          </div>
          <div className="performance-bar-row">
            <span>Τελική εκτίμηση</span>
            <div className="performance-bar-track">
              <span className="performance-bar-final" style={{ width: results.estimatedFinalValue > 0 ? '100%' : '0%' }} />
            </div>
            <strong>{formatCurrency(results.estimatedFinalValue)}</strong>
          </div>
        </div>
      </div>

      <div className="performance-metric-grid">
        <article className="performance-metric-card">
          <span>Αρχικό Ποσό Επένδυσης</span>
          <strong>{formatCurrency(initialInvestment)}</strong>
        </article>
        <article className="performance-metric-card">
          <span>Μηνιαία Επένδυση</span>
          <strong>{formatCurrency(monthlyContribution)}</strong>
        </article>
        <article className="performance-metric-card">
          <span>Συνολικό Ποσό Εισφορών</span>
          <strong>{formatCurrency(results.totalContributions)}</strong>
        </article>
        <article className="performance-metric-card">
          <span>Ενδεικτικό ROI</span>
          <strong className="performance-positive">{results.roiPercent.toFixed(1)}%</strong>
        </article>
        <article className="performance-metric-card">
          <span>Ενδεικτικό Ποσοστό Επιτυχίας</span>
          <strong className="performance-positive">{results.successScore.toFixed(1)}%</strong>
          <small>Εκπαιδευτικός δείκτης, όχι πραγματική πιθανότητα κέρδους</small>
        </article>
        <article className="performance-metric-card">
          <span>Εκτιμώμενο Κέρδος</span>
          <strong className="performance-positive">{formatCurrency(results.estimatedProfit)}</strong>
        </article>
      </div>

      <p className="performance-disclaimer">
        Τα αποτελέσματα αποτελούν υποθετικές προσομοιώσεις για εκπαιδευτικούς σκοπούς. Δεν αποτελούν πραγματική πρόβλεψη απόδοσης ή επενδυτική συμβουλή. Ο ενδεικτικός δείκτης επιτυχίας δεν είναι πραγματική πιθανότητα κέρδους.
      </p>
    </section>
  )
}

export default InvestmentPerformance
