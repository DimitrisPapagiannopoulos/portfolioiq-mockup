export type InvestmentRisk = 'Χαμηλό' | 'Μεσαίο' | 'Υψηλό'

export type InvestmentOption = {
  name: string
  description: string
  risk: InvestmentRisk
  icon: string
}

export type InvestmentCategory = {
  id: string
  title: string
  icon: string
  options: InvestmentOption[]
}

export const investmentCategories: InvestmentCategory[] = [
  {
    id: 'stocks',
    title: 'Μετοχές',
    icon: '↗',
    options: [
      {
        name: 'Apple (AAPL)',
        description: 'Μετοχή εταιρείας τεχνολογίας με γνωστά προϊόντα και υπηρεσίες.',
        risk: 'Υψηλό',
        icon: '◉',
      },
      {
        name: 'Microsoft (MSFT)',
        description: 'Μετοχή εταιρείας λογισμικού και ψηφιακών υπηρεσιών.',
        risk: 'Υψηλό',
        icon: '▦',
      },
      {
        name: 'NVIDIA (NVDA)',
        description: 'Μετοχή εταιρείας που αναπτύσσει επεξεργαστές και τεχνολογίες υπολογιστών.',
        risk: 'Υψηλό',
        icon: '⬡',
      },
      {
        name: 'Amazon (AMZN)',
        description: 'Μετοχή εταιρείας ηλεκτρονικού εμπορίου και διαδικτυακών υπηρεσιών.',
        risk: 'Υψηλό',
        icon: '◇',
      },
    ],
  },
  {
    id: 'etfs',
    title: 'ETF',
    icon: '▤',
    options: [
      {
        name: 'Vanguard S&P 500 ETF (VOO)',
        description: 'Ακολουθεί ένα σύνολο μεγάλων εταιρειών των Ηνωμένων Πολιτειών.',
        risk: 'Μεσαίο',
        icon: '◫',
      },
      {
        name: 'iShares Core S&P 500 ETF (IVV)',
        description: 'Περιλαμβάνει πολλές από τις μεγαλύτερες εταιρείες των Ηνωμένων Πολιτειών.',
        risk: 'Μεσαίο',
        icon: '◫',
      },
      {
        name: 'Invesco QQQ ETF (QQQ)',
        description: 'Ακολουθεί κυρίως μεγάλες εταιρείες που συνδέονται με την τεχνολογία.',
        risk: 'Υψηλό',
        icon: '⌘',
      },
      {
        name: 'Vanguard Total Stock Market ETF (VTI)',
        description: 'Προσφέρει έκθεση σε εταιρείες διαφορετικών μεγεθών στις Ηνωμένες Πολιτείες.',
        risk: 'Μεσαίο',
        icon: '◫',
      },
    ],
  },
  {
    id: 'bonds',
    title: 'Ομόλογα',
    icon: '≋',
    options: [
      {
        name: 'Έντοκα γραμμάτια ΗΠΑ',
        description: 'Βραχυπρόθεσμοι τίτλοι που εκδίδονται από το αμερικανικό δημόσιο.',
        risk: 'Χαμηλό',
        icon: '▱',
      },
      {
        name: 'Μεσοπρόθεσμα ομόλογα ΗΠΑ',
        description: 'Τίτλοι που εκδίδονται από το δημόσιο των Ηνωμένων Πολιτειών.',
        risk: 'Χαμηλό',
        icon: '▱',
      },
      {
        name: 'Γερμανικά κρατικά ομόλογα',
        description: 'Τίτλοι που εκδίδονται από το γερμανικό δημόσιο.',
        risk: 'Χαμηλό',
        icon: '▱',
      },
      {
        name: 'Ελληνικά κρατικά ομόλογα',
        description: 'Τίτλοι που εκδίδονται από το ελληνικό δημόσιο.',
        risk: 'Μεσαίο',
        icon: '▱',
      },
    ],
  },
  {
    id: 'cryptocurrencies',
    title: 'Κρυπτονομίσματα',
    icon: '◇',
    options: [
      {
        name: 'Bitcoin (BTC)',
        description: 'Ψηφιακό περιουσιακό στοιχείο που λειτουργεί σε αποκεντρωμένο δίκτυο.',
        risk: 'Υψηλό',
        icon: '₿',
      },
      {
        name: 'Ethereum (ETH)',
        description: 'Ψηφιακό περιουσιακό στοιχείο που χρησιμοποιείται στο δίκτυο Ethereum.',
        risk: 'Υψηλό',
        icon: '◆',
      },
      {
        name: 'Solana (SOL)',
        description: 'Ψηφιακό περιουσιακό στοιχείο του δικτύου Solana.',
        risk: 'Υψηλό',
        icon: '◎',
      },
      {
        name: 'XRP (XRP)',
        description: 'Ψηφιακό περιουσιακό στοιχείο που συνδέεται με το δίκτυο XRP Ledger.',
        risk: 'Υψηλό',
        icon: '✕',
      },
    ],
  },
  {
    id: 'cash-liquidity',
    title: 'Μετρητά και Ρευστότητα',
    icon: '◌',
    options: [
      {
        name: 'Τραπεζικές καταθέσεις',
        description: 'Χρήματα που τηρούνται σε τραπεζικό λογαριασμό.',
        risk: 'Χαμηλό',
        icon: '▣',
      },
      {
        name: 'Λογαριασμοί ταμιευτηρίου',
        description: 'Τραπεζικοί λογαριασμοί για φύλαξη χρημάτων και εύκολη πρόσβαση.',
        risk: 'Χαμηλό',
        icon: '▣',
      },
      {
        name: 'Προθεσμιακές καταθέσεις',
        description: 'Καταθέσεις που παραμένουν στην τράπεζα για συμφωνημένο χρονικό διάστημα.',
        risk: 'Χαμηλό',
        icon: '▣',
      },
      {
        name: 'Αμοιβαία κεφάλαια χρηματαγοράς',
        description: 'Κεφάλαια που επενδύουν σε βραχυπρόθεσμα χρηματοοικονομικά μέσα.',
        risk: 'Χαμηλό',
        icon: '◍',
      },
    ],
  },
]
