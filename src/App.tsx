import { lazy, Suspense, useState } from 'react'
import { classifyInvestorSegment } from './investorSegmentation'
import { investmentCategories } from './investmentOptions'
import InvestmentPerformance from './InvestmentPerformancePanel'
import { calculateIllustrativePerformance } from './investmentPerformance'

const PortfolioDonut = lazy(() => import('./PortfolioDonut'))

type InvestmentProfile = {
  age: string
  employment: string
  income: string
  initialInvestment: string
  monthlyInvestment: string
  horizon: string
  riskTolerance: string
}

type Screen = 'welcome' | 'questionnaire' | 'analysis' | 'allocation' | 'scenario' | 'investment-options'
type InvestorProfileType = 'conservative' | 'balanced' | 'dynamic'
type AssetKey = 'shares' | 'etfs' | 'bonds' | 'cash' | 'crypto'

type AssetAllocation = {
  key: AssetKey
  name: string
  percentage: number
  color: string
}

type ScenarioPreferences = Pick<InvestmentProfile, 'riskTolerance' | 'horizon' | 'monthlyInvestment'>

type InvestorAnalysis = {
  type: InvestorProfileType
  score: number
  factors: {
    risk: number
    horizon: number
    age: number
    income: number
    employment: number
    monthlyInvestment: number
    initialInvestment: number
  }
  title: string
  risk: string
  description: string
  characteristics: string[]
}

const profileDetails: Record<InvestorProfileType, Omit<InvestorAnalysis, 'type' | 'score' | 'factors'>> = {
  conservative: {
    title: 'Συντηρητικός επενδυτής',
    risk: 'Χαμηλή',
    description:
      'Δίνεις προτεραιότητα στη σταθερότητα και στην προστασία του κεφαλαίου, με προσεκτική στάση απέναντι στις διακυμάνσεις.',
    characteristics: [
      'Προτιμάς ηπιότερες διακυμάνσεις στην αξία των επενδύσεων.',
      'Ένας πιο σύντομος ορίζοντας ευνοεί την προσεκτική προσέγγιση.',
      'Η οικονομική σου άνεση λαμβάνεται υπόψη πριν από μεγαλύτερο ρίσκο.',
    ],
  },
  balanced: {
    title: 'Ισορροπημένος επενδυτής',
    risk: 'Μέτρια',
    description:
      'Αναζητάς μια ισορροπία ανάμεσα στη σταθερότητα και στις δυνατότητες ανάπτυξης, αποδεχόμενος ελεγχόμενες διακυμάνσεις.',
    characteristics: [
      'Συνδυάζεις προσεκτική στάση με περιθώριο για ανάπτυξη.',
      'Ο χρονικός ορίζοντας και οι τακτικές εισφορές στηρίζουν μια μετρημένη στρατηγική.',
      'Οι διακυμάνσεις είναι αποδεκτές όταν συμβαδίζουν με τις δυνατότητές σου.',
    ],
  },
  dynamic: {
    title: 'Δυναμικός επενδυτής',
    risk: 'Υψηλή',
    description:
      'Έχεις μεγαλύτερη ανοχή στις βραχυπρόθεσμες διακυμάνσεις και μακρύτερο περιθώριο για να επιδιώξεις μακροπρόθεσμη ανάπτυξη.',
    characteristics: [
      'Αποδέχεσαι υψηλότερες διακυμάνσεις στην αξία των επενδύσεων.',
      'Ο μεγαλύτερος χρονικός ορίζοντας επιτρέπει περισσότερο χρόνο για ανάκαμψη.',
      'Η οικονομική σου εικόνα υποστηρίζει μια πιο ενεργητική στάση.',
    ],
  },
}

const incomeMidpoints: Record<string, number> = {
  'Έως 1.000€': 500,
  '1.001–2.000€': 1500,
  '2.001–3.000€': 2500,
  '3.001–5.000€': 4000,
  'Πάνω από 5.000€': 6000,
}

function analyzeProfile(answers: InvestmentProfile): InvestorAnalysis {
  const ageScore: Record<string, number> = {
    '18–24': 2,
    '25–34': 2,
    '35–44': 1,
    '45–54': 0,
    '55+': 0,
  }
  const horizonScore: Record<string, number> = {
    'Έως 1 έτος': 0,
    '1–3 έτη': 1,
    '3–5 έτη': 2,
    '5–10 έτη': 3,
    'Πάνω από 10 έτη': 4,
  }
  const riskScore: Record<string, number> = { Χαμηλή: 0, Μέτρια: 4, Υψηλή: 8 }
  const incomeScore: Record<string, number> = {
    'Έως 1.000€': 0,
    '1.001–2.000€': 0,
    '2.001–3.000€': 1,
    '3.001–5.000€': 1,
    'Πάνω από 5.000€': 2,
  }
  const employmentScore: Record<string, number> = {
    Φοιτητής: -1,
    Μισθωτός: 1,
    'Ελεύθερος επαγγελματίας': 0,
    Άνεργος: -2,
    Συνταξιούχος: -1,
  }
  const monthlyAmount = Number(answers.monthlyInvestment)
  const initialAmount = Number(answers.initialInvestment)
  const estimatedIncome = incomeMidpoints[answers.income] ?? 0
  const contributionRatio = estimatedIncome > 0 ? monthlyAmount / estimatedIncome : 0
  const contributionScore =
    monthlyAmount > 0 && contributionRatio <= 0.1 ? 1 : contributionRatio > 0.25 ? -1 : 0
  const initialAmountScore =
    initialAmount >= estimatedIncome * 3 ? 1 : initialAmount < estimatedIncome * 0.5 ? -1 : 0
  const factors = {
    risk: riskScore[answers.riskTolerance] ?? 0,
    horizon: horizonScore[answers.horizon] ?? 0,
    age: ageScore[answers.age] ?? 0,
    income: incomeScore[answers.income] ?? 0,
    employment: employmentScore[answers.employment] ?? 0,
    monthlyInvestment: contributionScore,
    initialInvestment: initialAmountScore,
  }

  const score =
    factors.risk +
    factors.horizon +
    factors.age +
    factors.income +
    factors.employment +
    factors.monthlyInvestment +
    factors.initialInvestment

  const type: InvestorProfileType =
    score <= 5 ? 'conservative' : score <= 12 ? 'balanced' : 'dynamic'

  return { type, score, factors, ...profileDetails[type] }
}

const assetDetails: Array<Pick<AssetAllocation, 'key' | 'name' | 'color'>> = [
  { key: 'shares', name: 'Μετοχές', color: '#3478f6' },
  { key: 'etfs', name: 'ETFs', color: '#38d9f5' },
  { key: 'bonds', name: 'Ομόλογα', color: '#35d6a0' },
  { key: 'cash', name: 'Μετρητά', color: '#a9bad0' },
  { key: 'crypto', name: 'Κρυπτονομίσματα', color: '#c5a2ff' },
]

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function getScenarioDefaults(profile: InvestmentProfile): ScenarioPreferences {
  return {
    riskTolerance: profile.riskTolerance,
    horizon: profile.horizon,
    monthlyInvestment: String(Math.max(0, Number(profile.monthlyInvestment) || 0)),
  }
}

function createAllocation(answers: InvestmentProfile, analysis: InvestorAnalysis): AssetAllocation[] {
  const baseWeights: Record<InvestorProfileType, number[]> = {
    conservative: [12, 22, 38, 28, 0],
    balanced: [28, 25, 27, 15, 5],
    dynamic: [43, 27, 15, 9, 6],
  }
  const ageTilt: Record<string, number> = {
    '18–24': 2,
    '25–34': 1,
    '35–44': 0,
    '45–54': -1,
    '55+': -2,
  }
  const horizonTilt: Record<string, number> = {
    'Έως 1 έτος': -2,
    '1–3 έτη': -1,
    '3–5 έτη': 0,
    '5–10 έτη': 1,
    'Πάνω από 10 έτη': 2,
  }
  const employmentTilt: Record<string, number> = {
    Φοιτητής: -0.5,
    Μισθωτός: 0.5,
    'Ελεύθερος επαγγελματίας': 0,
    Άνεργος: -1,
    Συνταξιούχος: -0.75,
  }
  const riskTilt: Record<string, number> = { Χαμηλή: -1, Μέτρια: 0, Υψηλή: 1 }
  const income = incomeMidpoints[answers.income] ?? 500
  const monthlyRatio = Number(answers.monthlyInvestment) / income
  const initialRatio = Number(answers.initialInvestment) / income
  const incomeTilt = ((income - 2500) / 3500) * 1.2
  const monthlyTilt = clamp(0.8 - monthlyRatio * 5, -2, 1)
  const initialTilt = clamp((initialRatio - 1) * 0.7, -1.5, 1.5)
  const growthTilt = clamp(
    (riskTilt[answers.riskTolerance] ?? 0) * 3 +
      (horizonTilt[answers.horizon] ?? 0) * 1.4 +
      (ageTilt[answers.age] ?? 0) * 0.65 +
      incomeTilt +
      (employmentTilt[answers.employment] ?? 0) +
      monthlyTilt +
      initialTilt,
    -12,
    12,
  )

  const weights = [...baseWeights[analysis.type]]
  const cryptoTilt =
    analysis.type === 'conservative'
      ? 0
      : clamp(
          (riskTilt[answers.riskTolerance] ?? 0) * 0.7 +
            (horizonTilt[answers.horizon] ?? 0) * 0.35,
          -weights[4],
          8 - weights[4],
        )
  const equityTilt = growthTilt - cryptoTilt

  weights[0] += equityTilt * 0.6
  weights[1] += equityTilt * 0.4
  weights[4] += cryptoTilt
  weights[2] -= growthTilt * 0.65
  weights[3] -= growthTilt * 0.35

  const safeWeights = weights.map((weight) => Math.max(0, weight))
  const total = safeWeights.reduce((sum, weight) => sum + weight, 0)
  const exactPercentages = safeWeights.map((weight) => (weight / total) * 100)
  const percentages = exactPercentages.map(Math.floor)
  let remainder = 100 - percentages.reduce((sum, percentage) => sum + percentage, 0)
  const remainderOrder = exactPercentages
    .map((percentage, index) => ({ index, fraction: percentage - Math.floor(percentage) }))
    .sort((left, right) => right.fraction - left.fraction)

  for (let index = 0; index < remainder; index += 1) {
    percentages[remainderOrder[index].index] += 1
  }

  return assetDetails.map((asset, index) => ({
    ...asset,
    percentage: percentages[index],
  }))
}

const initialProfile: InvestmentProfile = {
  age: '',
  employment: '',
  income: '',
  initialInvestment: '',
  monthlyInvestment: '',
  horizon: '',
  riskTolerance: '',
}

const questions = [
  {
    key: 'age',
    title: 'Ηλικία',
    options: ['18–24', '25–34', '35–44', '45–54', '55+'],
  },
  {
    key: 'employment',
    title: 'Εργασιακή κατάσταση',
    options: ['Φοιτητής', 'Μισθωτός', 'Ελεύθερος επαγγελματίας', 'Άνεργος', 'Συνταξιούχος'],
  },
  {
    key: 'income',
    title: 'Μηνιαίο εισόδημα',
    options: ['Έως 1.000€', '1.001–2.000€', '2.001–3.000€', '3.001–5.000€', 'Πάνω από 5.000€'],
  },
  {
    key: 'horizon',
    title: 'Επενδυτικός ορίζοντας',
    options: ['Έως 1 έτος', '1–3 έτη', '3–5 έτη', '5–10 έτη', 'Πάνω από 10 έτη'],
  },
  {
    key: 'riskTolerance',
    title: 'Ανοχή κινδύνου',
    options: ['Χαμηλή', 'Μέτρια', 'Υψηλή'],
  },
] as const

function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [profile, setProfile] = useState<InvestmentProfile>(initialProfile)
  const [scenarioPreferences, setScenarioPreferences] = useState<ScenarioPreferences | null>(null)

  const updateProfile = (field: keyof InvestmentProfile, value: string) => {
    setScenarioPreferences(null)
    setProfile((currentProfile) => ({ ...currentProfile, [field]: value }))
  }

  const openScenario = () => {
    setScenarioPreferences(null)
    setScreen('scenario')
  }

  const profileIsComplete = Object.values(profile).every((answer) => answer.trim() !== '')
  const analysis = analyzeProfile(profile)
  const investorSegment = classifyInvestorSegment(profile)
  const allocation = createAllocation(profile, analysis)
  const activeScenario = scenarioPreferences ?? getScenarioDefaults(profile)
  const scenarioProfile = { ...profile, ...activeScenario }
  const scenarioAllocation = createAllocation(scenarioProfile, analysis)
  const scenarioTotal = scenarioAllocation.reduce((total, asset) => total + asset.percentage, 0)
  const initialAmount = Number(profile.initialInvestment)
  const activeMonthlyInvestment = Number(activeScenario.monthlyInvestment)
  const scenarioMonthlyMax = Math.max(1000, Math.ceil(Number(profile.monthlyInvestment) / 100) * 100)
  const investmentPerformance = calculateIllustrativePerformance({
    initialInvestment: initialAmount,
    monthlyContribution: activeMonthlyInvestment,
    horizon: profile.horizon,
    riskProfile: analysis.type,
    scenarioSettings: activeScenario,
    allocation: scenarioAllocation,
  })
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('el-GR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
    }).format(amount)

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="PortfolioIQ, αρχική σελίδα">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>PortfolioIQ</span>
        </a>
        <span className="prototype-label">
          <span className="status-dot" />
          Εκπαιδευτικό πρωτότυπο
        </span>
      </header>

      {screen === 'questionnaire' ? (
        <section className="questionnaire-layout" aria-labelledby="questionnaire-title">
          <div className="progress-header">
            <div className="progress-copy">
              <span>Η ΔΙΑΔΡΟΜΗ ΣΟΥ</span>
              <span>Βήμα 2 από 6</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Πρόοδος διαδικασίας"
              aria-valuemin={1}
              aria-valuemax={6}
              aria-valuenow={2}
            >
              <span className="progress-two-sixths" />
            </div>
          </div>
          <div className="questionnaire-heading">
            <p className="eyebrow">ΤΟ ΠΡΟΦΙΛ ΣΟΥ</p>
            <h1 id="questionnaire-title">Ας γνωριστούμε καλύτερα.</h1>
            <p className="questionnaire-intro">
              Οι απαντήσεις σου μάς βοηθούν να κατανοήσουμε τις ανάγκες και τους στόχους σου.
            </p>
          </div>

          <form
            className="questionnaire-form"
            onSubmit={(event) => {
              event.preventDefault()
              if (profileIsComplete) setScreen('analysis')
            }}
          >
            <section className="form-section" aria-labelledby="about-you-title">
              <div className="form-section-heading">
                <span className="section-number">01</span>
                <div>
                  <h2 id="about-you-title">Λίγα για σένα</h2>
                  <p>Μας βοηθούν να καταλάβουμε καλύτερα το σημείο εκκίνησής σου.</p>
                </div>
              </div>
              <div className="question-grid">
                {questions.slice(0, 2).map((question) => (
                  <fieldset className="question-field" key={question.key}>
                    <legend>{question.title}</legend>
                    <div className="choice-list">
                      {question.options.map((option) => (
                        <label
                          className={`choice-card${profile[question.key] === option ? ' is-selected' : ''}`}
                          key={option}
                        >
                          <input
                            type="radio"
                            name={question.key}
                            value={option}
                            checked={profile[question.key] === option}
                            onChange={(event) => updateProfile(question.key, event.target.value)}
                            required
                          />
                          <span>{option}</span>
                          <span className="choice-check" aria-hidden="true" />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            </section>

            <section className="form-section" aria-labelledby="finances-title">
              <div className="form-section-heading">
                <span className="section-number">02</span>
                <div>
                  <h2 id="finances-title">Τα οικονομικά σου</h2>
                  <p>Οι απαντήσεις παραμένουν ιδιωτικές και χρησιμοποιούνται μόνο σε αυτό το πρωτότυπο.</p>
                </div>
              </div>
              <fieldset className="question-field">
                <legend>{questions[2].title}</legend>
                <div className="choice-list">
                  {questions[2].options.map((option) => (
                    <label
                      className={`choice-card${profile.income === option ? ' is-selected' : ''}`}
                      key={option}
                    >
                      <input
                        type="radio"
                        name="income"
                        value={option}
                        checked={profile.income === option}
                        onChange={(event) => updateProfile('income', event.target.value)}
                        required
                      />
                      <span>{option}</span>
                      <span className="choice-check" aria-hidden="true" />
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="amount-grid">
                <label className="amount-field" htmlFor="initial-investment">
                  <span>Αρχικό ποσό επένδυσης</span>
                  <span className="amount-input-wrap">
                    <input
                      id="initial-investment"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="decimal"
                      placeholder="π.χ. 1.000"
                      value={profile.initialInvestment}
                      onChange={(event) => updateProfile('initialInvestment', event.target.value)}
                      required
                    />
                    <span aria-hidden="true">€</span>
                  </span>
                </label>
                <label className="amount-field" htmlFor="monthly-investment">
                  <span>Μηνιαίο ποσό επένδυσης</span>
                  <span className="amount-input-wrap">
                    <input
                      id="monthly-investment"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="decimal"
                      placeholder="π.χ. 100"
                      value={profile.monthlyInvestment}
                      onChange={(event) => updateProfile('monthlyInvestment', event.target.value)}
                      required
                    />
                    <span aria-hidden="true">€</span>
                  </span>
                </label>
              </div>
            </section>

            <section className="form-section" aria-labelledby="goals-title">
              <div className="form-section-heading">
                <span className="section-number">03</span>
                <div>
                  <h2 id="goals-title">Οι επενδυτικοί σου στόχοι</h2>
                  <p>Δεν υπάρχουν σωστές ή λάθος απαντήσεις — μόνο ό,τι ταιριάζει σε σένα.</p>
                </div>
              </div>
              {questions.slice(3).map((question) => (
                <fieldset className="question-field" key={question.key}>
                  <legend>{question.title}</legend>
                  <div className="choice-list">
                    {question.options.map((option) => (
                      <label
                        className={`choice-card${profile[question.key] === option ? ' is-selected' : ''}`}
                        key={option}
                      >
                        <input
                          type="radio"
                          name={question.key}
                          value={option}
                          checked={profile[question.key] === option}
                          onChange={(event) => updateProfile(question.key, event.target.value)}
                          required
                        />
                        <span>{option}</span>
                        <span className="choice-check" aria-hidden="true" />
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </section>

            <div className="form-actions">
              <button className="back-button" type="button" onClick={() => setScreen('welcome')}>
                <span className="back-arrow" aria-hidden="true" />
                Πίσω
              </button>
              <button className="continue-button" type="submit" disabled={!profileIsComplete}>
                Συνέχεια
                <span className="button-arrow" aria-hidden="true" />
              </button>
            </div>
            <p className="required-note">Συμπλήρωσε όλα τα πεδία για να συνεχίσεις.</p>
          </form>
        </section>
      ) : screen === 'analysis' ? (
        <section className="results-layout" aria-labelledby="analysis-title">
          <div className="progress-header">
            <div className="progress-copy">
              <span>Η ΔΙΑΔΡΟΜΗ ΣΟΥ</span>
              <span>Βήμα 3 από 6</span>
            </div>
            <div className="progress-track" role="progressbar" aria-label="Πρόοδος διαδικασίας" aria-valuemin={1} aria-valuemax={6} aria-valuenow={3}>
              <span className="progress-three-sixths" />
            </div>
          </div>

          <div className="results-heading">
            <p className="eyebrow">Η ΑΝΑΛΥΣΗ ΣΟΥ</p>
            <h1 id="analysis-title">Ένα προφίλ, φτιαγμένο γύρω από εσένα.</h1>
            <p>Με βάση τις απαντήσεις σου, αυτό είναι το επενδυτικό προφίλ που περιγράφει καλύτερα τη στάση σου.</p>
          </div>

          <article className={`profile-hero profile-${analysis.type}`}>
            <div className="profile-hero-top">
              <span className="profile-symbol" aria-hidden="true">
                {analysis.type === 'conservative' ? '◈' : analysis.type === 'balanced' ? '◎' : '↗'}
              </span>
              <span className="profile-tag">ΤΟ ΠΡΟΦΙΛ ΣΟΥ</span>
            </div>
            <h2>{investorSegment.title}</h2>
            <p>{investorSegment.description}</p>
            <div className="profile-summary-grid">
              <div className="risk-indicator" aria-label={`Επίπεδο κινδύνου: ${investorSegment.riskLevel}`}>
                <div className="risk-indicator-label">
                  <span>Επίπεδο κινδύνου</span>
                  <strong>{investorSegment.riskLevel}</strong>
                </div>
                <div className={`risk-meter risk-${investorSegment.riskLevelKey}`} aria-hidden="true">
                  <span /><span /><span />
                </div>
                <div className="risk-meter-labels" aria-hidden="true">
                  <span>Χαμηλό</span><span>Μέτριο</span><span>Υψηλό</span>
                </div>
              </div>
              <div className="profile-horizon">
                <span>Επενδυτικός ορίζοντας</span>
                <strong>{profile.horizon}</strong>
              </div>
            </div>
          </article>

          <InvestmentPerformance
            results={investmentPerformance}
            initialInvestment={initialAmount}
            monthlyContribution={activeMonthlyInvestment}
            riskTolerance={activeScenario.riskTolerance}
            horizon={activeScenario.horizon}
            formatCurrency={formatCurrency}
            idPrefix="analysis-performance"
          />

          <section className="results-section" aria-labelledby="characteristics-title">
            <div className="results-section-title">
              <span className="results-section-icon" aria-hidden="true">✦</span>
              <div>
                <h2 id="characteristics-title">Τι χαρακτηρίζει το τμήμα σου</h2>
                <p>Βασικά χαρακτηριστικά της συγκεκριμένης επενδυτικής προσέγγισης.</p>
              </div>
            </div>
            <div className="characteristic-grid">
              {investorSegment.characteristics.map((characteristic, index) => (
                <article className="characteristic-card" key={characteristic}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{characteristic}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="results-section reasons-section" aria-labelledby="reasons-title">
            <div className="results-section-title">
              <span className="results-section-icon" aria-hidden="true">⌁</span>
              <div>
                <h2 id="reasons-title">Γιατί επιλέχθηκε αυτό το τμήμα;</h2>
                <p>Τρεις λόγοι που συνδέουν την κατάταξη με τις δικές σου απαντήσεις.</p>
              </div>
            </div>
            <div className="reason-list">
              {investorSegment.reasons.map((reason, index) => (
                <div className="reason-row" key={reason}>
                  <span>{['Ανοχή κινδύνου & ορίζοντας', 'Αρχικό & μηνιαίο ποσό', 'Προσωπικό & οικονομικό πλαίσιο'][index]}</span>
                  <p>{reason}</p>
                </div>
              ))}
            </div>
          </section>

          <p className="educational-note">
            Η κατάταξη βασίζεται σε διαφανείς, προκαθορισμένους κανόνες του εκπαιδευτικού πρωτοτύπου και όχι σε μοντέλο μηχανικής μάθησης. Δεν αποτελεί επενδυτική συμβουλή ή εγγύηση αποτελέσματος.
          </p>

          <div className="results-actions">
            <button className="back-button" type="button" onClick={() => setScreen('questionnaire')}>
              <span className="back-arrow" aria-hidden="true" />
              Επεξεργασία απαντήσεων
            </button>
            <button className="continue-button" type="button" onClick={() => setScreen('allocation')}>
              Δες την προτεινόμενη κατανομή
              <span className="button-arrow" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : screen === 'allocation' ? (
        <section className="results-layout allocation-layout" aria-labelledby="allocation-title">
          <div className="progress-header">
            <div className="progress-copy">
              <span>Η ΔΙΑΔΡΟΜΗ ΣΟΥ</span>
              <span>Βήμα 4 από 6</span>
            </div>
            <div className="progress-track" role="progressbar" aria-label="Πρόοδος διαδικασίας" aria-valuemin={1} aria-valuemax={6} aria-valuenow={4}>
              <span className="progress-four-sixths" />
            </div>
          </div>
          <div className="results-heading">
            <p className="eyebrow">ΕΝΔΕΙΚΤΙΚΗ ΚΑΤΑΝΟΜΗ</p>
            <h1 id="allocation-title">Η κατανομή που ταιριάζει στην εικόνα σου.</h1>
            <p>Ένα εκπαιδευτικό σενάριο με βάση το προφίλ «{analysis.title}» και τις απαντήσεις σου.</p>
          </div>
          <div className="portfolio-dashboard">
            <section className="allocation-card portfolio-chart-card" aria-labelledby="allocation-chart-title">
              <div className="dashboard-card-heading">
                <div>
                  <h2 id="allocation-chart-title">Κατανομή κεφαλαίου</h2>
                  <p>Ενδεικτική κατανομή αρχικού ποσού</p>
                </div>
                <span className="dashboard-badge">100%</span>
              </div>
              <div className="portfolio-chart">
                <Suspense fallback={<div className="chart-loading">Φόρτωση γραφήματος…</div>}>
                  <PortfolioDonut allocation={allocation} />
                </Suspense>
                <div className="chart-center-label" aria-hidden="true">
                  <span>Αρχικό κεφάλαιο</span>
                  <strong>{formatCurrency(initialAmount)}</strong>
                </div>
              </div>
              <div className="portfolio-legend">
                {allocation.map((item) => (
                  <div className="portfolio-legend-row" key={item.key}>
                    <span className="portfolio-legend-name">
                      <span className="allocation-dot" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <strong>{item.percentage}%</strong>
                    <span className="portfolio-legend-amount">
                      {formatCurrency((initialAmount * item.percentage) / 100)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <aside className="portfolio-summary" aria-labelledby="summary-title">
              <div className="dashboard-card-heading">
                <div>
                  <h2 id="summary-title">Η σύνοψή σου</h2>
                  <p>Τα στοιχεία που διαμόρφωσαν την πρόταση</p>
                </div>
                <span className="summary-icon" aria-hidden="true">⌁</span>
              </div>
              <dl className="summary-list">
                <div>
                  <dt>Αρχικό κεφάλαιο</dt>
                  <dd>{formatCurrency(initialAmount)}</dd>
                </div>
                <div>
                  <dt>Μηνιαία επένδυση</dt>
                  <dd>{formatCurrency(Number(profile.monthlyInvestment))}</dd>
                </div>
                <div>
                  <dt>Επενδυτικός ορίζοντας</dt>
                  <dd>{profile.horizon}</dd>
                </div>
                <div>
                  <dt>Επενδυτικό προφίλ</dt>
                  <dd>{analysis.title}</dd>
                </div>
              </dl>
              <button className="summary-edit-button" type="button" onClick={() => setScreen('questionnaire')}>
                Επεξεργασία απαντήσεων
              </button>
            </aside>
          </div>

          <section className="results-section reasons-section portfolio-reasons" aria-labelledby="allocation-reasons-title">
            <div className="results-section-title">
              <span className="results-section-icon" aria-hidden="true">✦</span>
              <div>
                <h2 id="allocation-reasons-title">Γιατί προτείνεται αυτή η κατανομή;</h2>
                <p>Το εκπαιδευτικό σενάριο συνδυάζει το προφίλ σου με τις προτεραιότητές σου.</p>
              </div>
            </div>
            <div className="reason-list">
              <div className="reason-row">
                <span>Προφίλ &amp; ανοχή κινδύνου</span><strong>{analysis.title} · {profile.riskTolerance}</strong>
                <p>Η ανοχή σου στον κίνδυνο και το αποτέλεσμα της αξιολόγησης καθορίζουν την ισορροπία ανάμεσα σε μετοχές, ETFs και πιο αμυντικά στοιχεία.</p>
              </div>
              <div className="reason-row">
                <span>Χρονικός ορίζοντας</span><strong>{profile.horizon}</strong>
                <p>Ο επενδυτικός ορίζοντας επηρεάζει το μερίδιο των πιο ευμετάβλητων κατηγοριών έναντι ομολόγων και μετρητών.</p>
              </div>
              <div className="reason-row">
                <span>Οικονομικά στοιχεία</span><strong>{profile.income} · {profile.employment}</strong>
                <p>Το αρχικό κεφάλαιο των {formatCurrency(initialAmount)} και η μηνιαία εισφορά των {formatCurrency(Number(profile.monthlyInvestment))} σταθμίζονται σε σχέση με το εισόδημα και την εργασιακή σου κατάσταση.</p>
              </div>
              <div className="reason-row">
                <span>Ηλικιακή ομάδα</span><strong>{profile.age}</strong>
                <p>Η ηλικία λαμβάνεται υπόψη ως ήπια προσαρμογή της έκθεσης σε κατηγορίες με μεγαλύτερες διακυμάνσεις. Τα κρυπτονομίσματα παραμένουν περιορισμένα και μηδενικά στο συντηρητικό σενάριο.</p>
              </div>
            </div>
          </section>
          <p className="educational-note">
            Η κατανομή είναι αποκλειστικά ενδεικτική και εκπαιδευτική, όχι προσωπική επενδυτική σύσταση. Οι επενδύσεις ενέχουν κίνδυνο και η αξία τους μπορεί να μειωθεί.
          </p>
          <div className="results-actions">
            <button className="back-button" type="button" onClick={() => setScreen('analysis')}>
              <span className="back-arrow" aria-hidden="true" />
              Πίσω στο προφίλ
            </button>
            <button className="continue-button" type="button" onClick={openScenario}>
              Δοκίμασε διαφορετικό σενάριο
              <span className="button-arrow" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : screen === 'scenario' ? (
        <section className="results-layout scenario-layout" aria-labelledby="scenario-title">
          <div className="progress-header">
            <div className="progress-copy">
              <span>Η ΔΙΑΔΡΟΜΗ ΣΟΥ</span>
              <span>Βήμα 5 από 6</span>
            </div>
            <div className="progress-track" role="progressbar" aria-label="Πρόοδος διαδικασίας" aria-valuemin={1} aria-valuemax={6} aria-valuenow={5}>
              <span className="progress-five-sixths" />
            </div>
          </div>
          <div className="results-heading">
            <p className="eyebrow">ΕΡΓΑΣΤΗΡΙΟ ΣΕΝΑΡΙΩΝ</p>
            <h1 id="scenario-title">Δοκίμασε διαφορετικές επιλογές.</h1>
            <p>Προσάρμοσε τις προτιμήσεις σου και δες αμέσως πώς μεταβάλλεται η ενδεικτική κατανομή.</p>
          </div>

          <div className="scenario-dashboard">
            <section className="scenario-controls" aria-labelledby="scenario-controls-title">
              <div className="dashboard-card-heading">
                <div>
                  <h2 id="scenario-controls-title">Οι προτιμήσεις σου</h2>
                  <p>Κάθε αλλαγή ενημερώνει το σενάριο σε πραγματικό χρόνο.</p>
                </div>
                <span className="summary-icon" aria-hidden="true">⌁</span>
              </div>

              <fieldset className="scenario-control">
                <legend>Επίπεδο κινδύνου</legend>
                <div className="scenario-choice-list">
                  {[
                    { value: 'Χαμηλή', label: 'Χαμηλό' },
                    { value: 'Μέτρια', label: 'Μέτριο' },
                    { value: 'Υψηλή', label: 'Υψηλό' },
                  ].map(({ value, label }) => (
                    <label className={`scenario-choice${activeScenario.riskTolerance === value ? ' is-selected' : ''}`} key={value}>
                      <input
                        type="radio"
                        name="scenario-risk"
                        value={value}
                        checked={activeScenario.riskTolerance === value}
                        onChange={() => setScenarioPreferences({ ...activeScenario, riskTolerance: value })}
                      />
                      <span className="scenario-choice-indicator" aria-hidden="true" />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="scenario-control">
                <legend>Επενδυτικός ορίζοντας</legend>
                <div className="scenario-horizon-list">
                  {['Έως 1 έτος', '1–3 έτη', '3–5 έτη', '5–10 έτη', 'Πάνω από 10 έτη'].map((horizon) => (
                    <label className={`scenario-horizon${activeScenario.horizon === horizon ? ' is-selected' : ''}`} key={horizon}>
                      <input
                        type="radio"
                        name="scenario-horizon"
                        value={horizon}
                        checked={activeScenario.horizon === horizon}
                        onChange={() => setScenarioPreferences({ ...activeScenario, horizon })}
                      />
                      <span>{horizon}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="scenario-control">
                <label className="scenario-range-heading" htmlFor="scenario-monthly-investment">
                  <span>Μηνιαία επένδυση</span>
                  <strong>{formatCurrency(Number(activeScenario.monthlyInvestment))}</strong>
                </label>
                <input
                  className="scenario-slider"
                  id="scenario-monthly-investment"
                  type="range"
                  min="0"
                  max={scenarioMonthlyMax}
                  step="1"
                  value={activeScenario.monthlyInvestment}
                  onChange={(event) =>
                    setScenarioPreferences({ ...activeScenario, monthlyInvestment: event.target.value })
                  }
                  aria-label="Μηνιαία επένδυση"
                />
                <div className="slider-labels" aria-hidden="true">
                  <span>0€</span><span>{formatCurrency(scenarioMonthlyMax)}</span>
                </div>
              </div>
            </section>

            <aside className="scenario-summary" aria-labelledby="scenario-summary-title">
              <div className="dashboard-card-heading">
                <div>
                  <h2 id="scenario-summary-title">Το σενάριό σου</h2>
                  <p>Βασισμένο στο αρχικό σου προφίλ</p>
                </div>
                <span className="dashboard-badge">ΑΜΕΣΑ</span>
              </div>
              <dl className="summary-list">
                <div>
                  <dt>Αρχικό κεφάλαιο</dt>
                  <dd>{formatCurrency(initialAmount)}</dd>
                </div>
                <div>
                  <dt>Μηνιαία επένδυση</dt>
                  <dd>{formatCurrency(Number(activeScenario.monthlyInvestment))}</dd>
                </div>
                <div>
                  <dt>Επίπεδο κινδύνου</dt>
                  <dd>{activeScenario.riskTolerance}</dd>
                </div>
                <div>
                  <dt>Επενδυτικός ορίζοντας</dt>
                  <dd>{activeScenario.horizon}</dd>
                </div>
                <div>
                  <dt>Επενδυτικό προφίλ</dt>
                  <dd>{analysis.title}</dd>
                </div>
              </dl>
            </aside>
          </div>

          <InvestmentPerformance
            results={investmentPerformance}
            initialInvestment={initialAmount}
            monthlyContribution={activeMonthlyInvestment}
            riskTolerance={activeScenario.riskTolerance}
            horizon={activeScenario.horizon}
            formatCurrency={formatCurrency}
            idPrefix="scenario-performance"
          />

          <div className="scenario-live-grid">
            <section className="allocation-card portfolio-chart-card" aria-labelledby="scenario-allocation-title">
              <div className="dashboard-card-heading">
                <div>
                  <h2 id="scenario-allocation-title">Νέα ενδεικτική κατανομή</h2>
                  <p>Το νέο σενάριο αποτελεί συνολικά {scenarioTotal}%.</p>
                </div>
                <span className="dashboard-badge">100%</span>
              </div>
              <div className="portfolio-chart">
                <Suspense fallback={<div className="chart-loading">Φόρτωση γραφήματος…</div>}>
                  <PortfolioDonut allocation={scenarioAllocation} />
                </Suspense>
                <div className="chart-center-label" aria-hidden="true">
                  <span>Αρχικό κεφάλαιο</span>
                  <strong>{formatCurrency(initialAmount)}</strong>
                </div>
              </div>
              <div className="portfolio-legend">
                {scenarioAllocation.map((asset) => (
                  <div className="portfolio-legend-row" key={asset.key}>
                    <span className="portfolio-legend-name">
                      <span className="allocation-dot" style={{ backgroundColor: asset.color }} />
                      {asset.name}
                    </span>
                    <strong>{asset.percentage}%</strong>
                    <span className="portfolio-legend-amount">
                      {formatCurrency((initialAmount * asset.percentage) / 100)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="scenario-comparison" aria-labelledby="scenario-comparison-title">
              <div className="dashboard-card-heading">
                <div>
                  <h2 id="scenario-comparison-title">Αρχική πρόταση vs Νέο σενάριο</h2>
                  <p>Σύγκριση ποσοστών ανά κατηγορία.</p>
                </div>
              </div>
              <div className="comparison-list">
                {allocation.map((originalAsset) => {
                  const newAsset = scenarioAllocation.find((asset) => asset.key === originalAsset.key)
                  const change = (newAsset?.percentage ?? 0) - originalAsset.percentage
                  return (
                    <div className="comparison-row" key={originalAsset.key}>
                      <span className="comparison-name">
                        <span className="allocation-dot" style={{ backgroundColor: originalAsset.color }} />
                        {originalAsset.name}
                      </span>
                      <span className="comparison-value">{originalAsset.percentage}%</span>
                      <span className="comparison-arrow" aria-hidden="true">→</span>
                      <span className="comparison-value">{newAsset?.percentage ?? 0}%</span>
                      <strong className={change > 0 ? 'change-positive' : change < 0 ? 'change-negative' : 'change-neutral'}>
                        {change > 0 ? '+' : ''}{change}%
                      </strong>
                    </div>
                  )
                })}
              </div>
              <div className="comparison-legend">
                <span>Αρχική πρόταση</span><span>Νέο σενάριο</span>
              </div>
            </section>
          </div>

          <section className="results-section reasons-section portfolio-reasons" aria-labelledby="scenario-reasons-title">
            <div className="results-section-title">
              <span className="results-section-icon" aria-hidden="true">✦</span>
              <div>
                <h2 id="scenario-reasons-title">Γιατί επιλέχθηκε αυτή η κατανομή;</h2>
                <p>Η προσαρμογή ακολουθεί τις προτιμήσεις που επέλεξες για αυτό το σενάριο.</p>
              </div>
            </div>
            <div className="reason-list">
              <div className="reason-row">
                <span>Επίπεδο κινδύνου</span><strong>{activeScenario.riskTolerance}</strong>
                <p>{activeScenario.riskTolerance === 'Χαμηλή'
                  ? 'Η χαμηλή ανοχή κινδύνου αυξάνει το βάρος των ομολόγων και των μετρητών και περιορίζει την έκθεση σε κρυπτονομίσματα.'
                  : activeScenario.riskTolerance === 'Υψηλή'
                    ? 'Η υψηλή ανοχή κινδύνου επιτρέπει μεγαλύτερη έκθεση σε μετοχές και, σε περιορισμένο βαθμό, σε κρυπτονομίσματα.'
                    : 'Η μέτρια ανοχή κινδύνου οδηγεί σε πιο ισορροπημένο μείγμα αναπτυξιακών και αμυντικών στοιχείων.'}</p>
              </div>
              <div className="reason-row">
                <span>Επενδυτικός ορίζοντας</span><strong>{activeScenario.horizon}</strong>
                <p>Ο ορίζοντας που διάλεξες επηρεάζει την έκθεση σε πιο ευμετάβλητες κατηγορίες σε σχέση με τα ομόλογα και τα μετρητά.</p>
              </div>
              <div className="reason-row">
                <span>Μηνιαία επένδυση</span><strong>{formatCurrency(Number(activeScenario.monthlyInvestment))}</strong>
                <p>Η μηνιαία εισφορά σταθμίζεται σε σχέση με το δηλωμένο εισόδημά σου και προσαρμόζει ήπια την ενδεικτική κατανομή.</p>
              </div>
            </div>
          </section>

          <p className="educational-note">
            Το σενάριο είναι αποκλειστικά εκπαιδευτικό και ενδεικτικό, όχι επενδυτική συμβουλή ή υπόσχεση απόδοσης.
          </p>

          <div className="results-actions scenario-actions">
            <button
              className="back-button"
              type="button"
              onClick={() => setScenarioPreferences(null)}
            >
              <span className="back-arrow" aria-hidden="true" />
              Επαναφορά αρχικής πρότασης
            </button>
            <button className="continue-button" type="button" onClick={() => setScreen('allocation')}>
              Επιστροφή στο χαρτοφυλάκιο
              <span className="button-arrow" aria-hidden="true" />
            </button>
            <button className="continue-button" type="button" onClick={() => setScreen('investment-options')}>
              Δες επενδυτικές επιλογές
              <span className="button-arrow" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : screen === 'investment-options' ? (
        <section className="results-layout investment-options-layout" aria-labelledby="investment-options-title">
          <div className="progress-header">
            <div className="progress-copy">
              <span>Η ΔΙΑΔΡΟΜΗ ΣΟΥ</span>
              <span>Βήμα 6 από 6</span>
            </div>
            <div className="progress-track" role="progressbar" aria-label="Πρόοδος διαδικασίας" aria-valuemin={1} aria-valuemax={6} aria-valuenow={6}>
              <span className="progress-complete" />
            </div>
          </div>

          <div className="results-heading">
            <p className="eyebrow">ΕΚΠΑΙΔΕΥΤΙΚΟΣ ΟΔΗΓΟΣ</p>
            <h1 id="investment-options-title">Προτεινόμενες επενδυτικές επιλογές.</h1>
            <p>Γνώρισε ενδεικτικά παραδείγματα από διαφορετικές κατηγορίες. Οι ίδιες επιλογές εμφανίζονται σε όλους τους χρήστες.</p>
          </div>

          <nav className="investment-category-nav" aria-label="Πλοήγηση στις κατηγορίες επενδύσεων">
            {investmentCategories.map((category) => (
              <a className="investment-category-link" href={`#${category.id}`} key={category.id}>
                <span aria-hidden="true">{category.icon}</span>
                {category.title}
              </a>
            ))}
          </nav>

          <div className="investment-category-list">
            {investmentCategories.map((category) => (
              <section className="investment-category-section" id={category.id} aria-labelledby={`${category.id}-title`} key={category.id}>
                <div className="investment-category-heading">
                  <span className="investment-category-icon" aria-hidden="true">{category.icon}</span>
                  <h2 id={`${category.id}-title`}>{category.title}</h2>
                  <span className="investment-category-count">4 επιλογές</span>
                </div>
                <div className="investment-option-grid">
                  {category.options.map((option) => (
                    <article className="investment-option-card" key={option.name}>
                      <div className="investment-option-top">
                        <span className="investment-option-icon" aria-hidden="true">{option.icon}</span>
                        <span className={`investment-risk investment-risk-${option.risk === 'Χαμηλό' ? 'low' : option.risk === 'Μεσαίο' ? 'medium' : 'high'}`}>
                          {option.risk}
                        </span>
                      </div>
                      <h3>{option.name}</h3>
                      <p>{option.description}</p>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="investment-options-disclaimer">
            Οι επενδυτικές επιλογές παρουσιάζονται αποκλειστικά για εκπαιδευτικούς σκοπούς και δεν αποτελούν εξατομικευμένες επενδυτικές συστάσεις.
          </p>

          <div className="results-actions">
            <button className="back-button" type="button" onClick={() => setScreen('scenario')}>
              <span className="back-arrow" aria-hidden="true" />
              Πίσω στο εργαστήριο σεναρίων
            </button>
          </div>
        </section>
      ) : (
        <section className="welcome-layout" aria-labelledby="welcome-title">
          <div className="welcome-content">
            <p className="eyebrow">Η επενδυτική σου εικόνα, σε πρώτο πλάνο</p>
            <h1 id="welcome-title">
              Καλύτερες επιλογές, με βάση όσα έχουν σημασία για σένα.
            </h1>
            <p className="welcome-copy">
              Μια πιο προσωπική προσέγγιση στην κατανομή επενδύσεων ξεκινά εδώ.
            </p>
            <button
              className="start-button"
              type="button"
              onClick={() => setScreen('questionnaire')}
            >
              Ξεκίνα τώρα
              <span className="button-arrow" aria-hidden="true" />
            </button>
            <p className="disclaimer">
              Οι προτάσεις είναι ενδεικτικές και προορίζονται αποκλειστικά για εκπαιδευτική χρήση.
            </p>
          </div>

          <aside className="journey-card" aria-label="Τα βήματα της προσωπικής σου πρότασης">
            <div className="journey-card-heading">
              <span className="journey-label">Η ΔΙΑΔΡΟΜΗ ΣΟΥ</span>
              <span className="journey-mark" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            <h2>Μια καθαρή εικόνα ξεκινά από εσένα.</h2>
            <ol className="journey-steps">
              <li>
                <span className="journey-number">01</span>
                <span>Γνωρίζουμε το προφίλ σου</span>
              </li>
              <li>
                <span className="journey-number">02</span>
                <span>Καταγράφουμε τους στόχους σου</span>
              </li>
              <li>
                <span className="journey-number">03</span>
                <span>Παρουσιάζουμε μια ενδεικτική πρόταση</span>
              </li>
            </ol>
            <div className="journey-accent" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </aside>
        </section>
      )}

      <footer className="page-footer">PortfolioIQ <span aria-hidden="true">·</span> Πανεπιστημιακό έργο</footer>
    </main>
  )
}

export default App
