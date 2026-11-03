export type InvestorProfileAnswers = {
  age: string
  employment: string
  income: string
  initialInvestment: string
  monthlyInvestment: string
  horizon: string
  riskTolerance: string
}

export type InvestorSegmentId =
  | 'conservative-short-term'
  | 'liquidity-first'
  | 'elevated-risk-capacity'
  | 'dynamic-long-term'
  | 'systematic-monthly-saver'
  | 'gradual-capital-building'
  | 'balanced-medium-term'
  | 'balanced-long-term'

export type InvestorSegment = {
  id: InvestorSegmentId
  title: string
  description: string
  characteristics: string[]
  reasons: [string, string, string]
  riskLevel: string
  riskLevelKey: 'conservative' | 'balanced' | 'dynamic'
}

const incomeMidpoints: Record<string, number> = {
  'Έως 1.000€': 500,
  '1.001–2.000€': 1500,
  '2.001–3.000€': 2500,
  '3.001–5.000€': 4000,
  'Πάνω από 5.000€': 6000,
}

const horizonOrder: Record<string, number> = {
  'Έως 1 έτος': 0,
  '1–3 έτη': 1,
  '3–5 έτη': 2,
  '5–10 έτη': 3,
  'Πάνω από 10 έτη': 4,
}

const segmentDetails: Record<
  InvestorSegmentId,
  Pick<InvestorSegment, 'title' | 'characteristics'>
> = {
  'conservative-short-term': {
    title: 'Συντηρητικός επενδυτής βραχυπρόθεσμου ορίζοντα',
    characteristics: [
      'Προτεραιότητα στη σταθερότητα και στον περιορισμό των έντονων διακυμάνσεων.',
      'Ο σύντομος χρονικός ορίζοντας αφήνει λιγότερο χρόνο για ανάκαμψη από πιθανές απώλειες.',
      'Η ρευστότητα και η προσεκτική διαχείριση κεφαλαίου έχουν αυξημένη σημασία.',
    ],
  },
  'liquidity-first': {
    title: 'Προσεκτικός επενδυτής με προτεραιότητα στη ρευστότητα',
    characteristics: [
      'Η ευελιξία και η πρόσβαση στα κεφάλαια αποτελούν βασικές προτεραιότητες.',
      'Η επιλεγμένη ανοχή κινδύνου ή ο χρονικός ορίζοντας υποστηρίζουν μια μετρημένη στάση.',
      'Οι τακτικές εισφορές και το αρχικό κεφάλαιο λαμβάνονται υπόψη ξεχωριστά.',
    ],
  },
  'elevated-risk-capacity': {
    title: 'Επενδυτής με αυξημένη δυνατότητα ανάληψης επενδυτικού κινδύνου',
    characteristics: [
      'Η υψηλή δηλωμένη ανοχή κινδύνου συνδυάζεται με μακρύ χρονικό ορίζοντα.',
      'Σταθερή εργασιακή κατάσταση και τα ποσά που δηλώθηκαν ενισχύουν την εικόνα οικονομικής δυνατότητας.',
      'Η δυνατότητα αυτή δεν αναιρεί τις διακυμάνσεις ούτε εγγυάται θετική απόδοση.',
    ],
  },
  'dynamic-long-term': {
    title: 'Δυναμικός επενδυτής μακροπρόθεσμης ανάπτυξης',
    characteristics: [
      'Η υψηλή δηλωμένη ανοχή κινδύνου συνδυάζεται με χρόνο για μακροπρόθεσμη ανάπτυξη.',
      'Οι βραχυπρόθεσμες διακυμάνσεις είναι συμβατές με την προτίμηση που δήλωσες.',
      'Η στρατηγική παραμένει ενδεικτική και δεν αποτελεί σύσταση.',
    ],
  },
  'systematic-monthly-saver': {
    title: 'Συστηματικός μηνιαίος αποταμιευτής',
    characteristics: [
      'Η μηνιαία εισφορά είναι τουλάχιστον ίση με το αρχικό ποσό που δήλωσες.',
      'Η συνέπεια των περιοδικών εισφορών αποτελεί βασικό στοιχείο του προφίλ.',
      'Η επιλεγμένη ανοχή κινδύνου και ο ορίζοντας παραμένουν μέρος της αξιολόγησης.',
    ],
  },
  'gradual-capital-building': {
    title: 'Επενδυτής με σταδιακή δημιουργία κεφαλαίου',
    characteristics: [
      'Ένα σχετικά περιορισμένο αρχικό ποσό συμπληρώνεται από τακτικές μηνιαίες εισφορές.',
      'Η σταδιακή προσθήκη κεφαλαίου είναι κεντρικό χαρακτηριστικό του προφίλ.',
      'Οι εισφορές σταθμίζονται σε σχέση με το εύρος μηνιαίου εισοδήματος που δήλωσες.',
    ],
  },
  'balanced-medium-term': {
    title: 'Ισορροπημένος επενδυτής με μεσοπρόθεσμο ορίζοντα',
    characteristics: [
      'Συνδυασμός μετρημένης στάσης και δυνατότητας επιδίωξης ανάπτυξης.',
      'Ο μεσοπρόθεσμος ορίζοντας επηρεάζει την ισορροπία ανάμεσα στη σταθερότητα και την ανάπτυξη.',
      'Το αρχικό και το μηνιαίο ποσό συμπληρώνουν την εικόνα των επενδυτικών σου δυνατοτήτων.',
    ],
  },
  'balanced-long-term': {
    title: 'Ισορροπημένος μακροπρόθεσμος επενδυτής',
    characteristics: [
      'Ισορροπία ανάμεσα στη σταθερότητα και στις δυνατότητες μακροπρόθεσμης ανάπτυξης.',
      'Ο μεγαλύτερος ορίζοντας προσφέρει περισσότερο χρόνο για να απορροφηθούν οι διακυμάνσεις.',
      'Η τακτικότητα και το ύψος των εισφορών παραμένουν σημαντικά για την προσέγγιση.',
    ],
  },
}

function formatAmount(amount: number): string {
  return `${new Intl.NumberFormat('el-GR', { maximumFractionDigits: 0 }).format(amount)}€`
}

function explainAssignment(
  id: InvestorSegmentId,
  answers: InvestorProfileAnswers,
  initialInvestment: number,
  monthlyInvestment: number,
): string {
  switch (id) {
    case 'conservative-short-term':
      return `Η χαμηλή ανοχή κινδύνου και ο σύντομος ορίζοντας που επέλεξες (${answers.horizon}) οδηγούν σε προσεκτική, βραχυπρόθεσμη κατάταξη.`
    case 'liquidity-first':
      return answers.riskTolerance === 'Χαμηλή'
        ? `Η χαμηλή ανοχή κινδύνου που δήλωσες δίνει προτεραιότητα στη ρευστότητα, ακόμη και με ορίζοντα ${answers.horizon}.`
        : `Ο σύντομος ορίζοντας ${answers.horizon} περιορίζει τον διαθέσιμο χρόνο για διαχείριση διακυμάνσεων, παρά την ${answers.riskTolerance.toLowerCase()} ανοχή κινδύνου.`
    case 'elevated-risk-capacity':
      return `Η υψηλή ανοχή κινδύνου και ο μακρύς ορίζοντας ${answers.horizon} συνδυάζονται με τα οικονομικά στοιχεία που δήλωσες.`
    case 'dynamic-long-term':
      return `Η υψηλή ανοχή κινδύνου και ο ορίζοντας ${answers.horizon} υποστηρίζουν ένα δυναμικό προφίλ μακροπρόθεσμης ανάπτυξης.`
    case 'systematic-monthly-saver':
      return `Η μηνιαία εισφορά ${formatAmount(monthlyInvestment)} είναι τουλάχιστον ίση με το αρχικό ποσό ${formatAmount(initialInvestment)}, με μέτρια ανοχή κινδύνου και ορίζοντα ${answers.horizon}.`
    case 'gradual-capital-building':
      return `Με ορίζοντα ${answers.horizon}, το αρχικό ποσό ${formatAmount(initialInvestment)} συμπληρώνεται από μηνιαία εισφορά ${formatAmount(monthlyInvestment)}, υποστηρίζοντας τη σταδιακή δημιουργία κεφαλαίου.`
    case 'balanced-medium-term':
      return `Ο μεσοπρόθεσμος ορίζοντας ${answers.horizon} και η ${answers.riskTolerance.toLowerCase()} ανοχή κινδύνου ταιριάζουν σε μια ισορροπημένη προσέγγιση.`
    case 'balanced-long-term':
      return `Η μέτρια ανοχή κινδύνου και ο μακρύς ορίζοντας ${answers.horizon} ταιριάζουν σε μια ισορροπημένη μακροπρόθεσμη προσέγγιση.`
  }
}

function getSegmentId(answers: InvestorProfileAnswers): InvestorSegmentId {
  const horizon = horizonOrder[answers.horizon] ?? 0
  const income = incomeMidpoints[answers.income] ?? 0
  const initialInvestment = Math.max(0, Number(answers.initialInvestment) || 0)
  const monthlyInvestment = Math.max(0, Number(answers.monthlyInvestment) || 0)
  const monthlyRatio = income > 0 ? monthlyInvestment / income : 0
  const lowRisk = answers.riskTolerance === 'Χαμηλή'
  const highRisk = answers.riskTolerance === 'Υψηλή'
  const monthlySaver = monthlyInvestment > 0 && monthlyInvestment >= initialInvestment
  const gradualCapitalBuilder =
    monthlyInvestment > 0 &&
    income > 0 &&
    initialInvestment <= income * 1.5 &&
    monthlyRatio >= 0.05
  const stableEmployment = ['Μισθωτός', 'Ελεύθερος επαγγελματίας'].includes(answers.employment)
  const hasElevatedCapacity =
    stableEmployment &&
    income >= 2500 &&
    ((monthlyInvestment > 0 && monthlyRatio <= 0.15) || initialInvestment >= income * 3)

  if (lowRisk && horizon <= 1) return 'conservative-short-term'
  if (lowRisk || horizon <= 1) return 'liquidity-first'
  if (highRisk && horizon >= 3 && hasElevatedCapacity) return 'elevated-risk-capacity'
  if (highRisk && horizon >= 3) return 'dynamic-long-term'
  if (answers.riskTolerance === 'Μέτρια' && horizon >= 2 && monthlySaver) {
    return 'systematic-monthly-saver'
  }
  if (
    answers.riskTolerance !== 'Χαμηλή' &&
    horizon >= 2 &&
    gradualCapitalBuilder
  ) {
    return 'gradual-capital-building'
  }
  if (horizon <= 2) return 'balanced-medium-term'
  if (answers.riskTolerance === 'Μέτρια') return 'balanced-long-term'
  return 'balanced-medium-term'
}

export function classifyInvestorSegment(answers: InvestorProfileAnswers): InvestorSegment {
  const id = getSegmentId(answers)
  const details = segmentDetails[id]
  const riskLevelKey =
    answers.riskTolerance === 'Χαμηλή'
      ? 'conservative'
      : answers.riskTolerance === 'Υψηλή'
        ? 'dynamic'
        : 'balanced'
  const initialInvestment = Math.max(0, Number(answers.initialInvestment) || 0)
  const monthlyInvestment = Math.max(0, Number(answers.monthlyInvestment) || 0)
  const investmentReason =
    monthlyInvestment === 0
      ? `Δήλωσες αρχικό ποσό ${formatAmount(initialInvestment)} και μηδενική μηνιαία εισφορά, οπότε η κατάταξη λαμβάνει υπόψη κυρίως το διαθέσιμο αρχικό κεφάλαιο.`
      : monthlyInvestment >= initialInvestment
        ? `Το αρχικό ποσό ${formatAmount(initialInvestment)} και η μηνιαία εισφορά ${formatAmount(monthlyInvestment)} δείχνουν ότι οι περιοδικές καταβολές έχουν ουσιαστικό ρόλο στο πλάνο σου.`
        : `Το αρχικό ποσό ${formatAmount(initialInvestment)} πλαισιώνεται από μηνιαία εισφορά ${formatAmount(monthlyInvestment)}, η οποία συμπληρώνει σταδιακά το κεφάλαιο.`
  const description =
    `Η δική σου επιλογή για ${answers.riskTolerance.toLowerCase()} ανοχή κινδύνου και ορίζοντα ${answers.horizon}, ` +
    `μαζί με αρχικό ποσό ${formatAmount(initialInvestment)} και μηνιαία εισφορά ${formatAmount(monthlyInvestment)}, ` +
    'διαμορφώνει αυτό το ενδεικτικό επενδυτικό τμήμα.'

  return {
    id,
    ...details,
    description,
    reasons: [
      explainAssignment(id, answers, initialInvestment, monthlyInvestment),
      investmentReason,
      `Η ηλικιακή ομάδα ${answers.age}, η εργασιακή κατάσταση ${answers.employment} και το μηνιαίο εισόδημα ${answers.income} συνεκτιμώνται ως οικονομικό πλαίσιο, όχι ως αυτόματη ένδειξη ανοχής κινδύνου.`,
    ],
    riskLevel: answers.riskTolerance,
    riskLevelKey,
  }
}
