export type InvestmentRiskProfile = 'conservative' | 'balanced' | 'dynamic'

export type PerformanceScenarioSettings = {
  riskTolerance: string
  horizon: string
  monthlyInvestment: string
}

export type PerformanceAllocation = {
  key: string
  percentage: number
}

export type IllustrativePerformance = {
  totalContributions: number
  roiPercent: number
  successScore: number
  estimatedProfit: number
  estimatedFinalValue: number
}

type CalculateIllustrativePerformanceInput = {
  initialInvestment: number
  monthlyContribution: number
  horizon: string
  riskProfile: InvestmentRiskProfile
  scenarioSettings: PerformanceScenarioSettings
  allocation: readonly PerformanceAllocation[]
}

const horizonYears: Record<string, number> = {
  'Έως 1 έτος': 1,
  '1–3 έτη': 2,
  '3–5 έτη': 4,
  '5–10 έτη': 7,
  'Πάνω από 10 έτη': 12,
}

const illustrativeAnnualRates: Record<string, number> = {
  shares: 5.5,
  etfs: 5,
  bonds: 2.5,
  cash: 1.5,
  crypto: 6.5,
}

const riskAdjustment: Record<string, number> = {
  Χαμηλή: -0.35,
  Μέτρια: 0,
  Υψηλή: 0.35,
}

const profileAdjustment: Record<InvestmentRiskProfile, number> = {
  conservative: -0.2,
  balanced: 0,
  dynamic: 0.2,
}

const successBase: Record<string, number> = {
  Χαμηλή: 68,
  Μέτρια: 62,
  Υψηλή: 56,
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

export function calculateIllustrativePerformance({
  initialInvestment,
  monthlyContribution,
  horizon,
  riskProfile,
  scenarioSettings,
  allocation,
}: CalculateIllustrativePerformanceInput): IllustrativePerformance {
  const initialAmount = nonNegative(initialInvestment)
  const scenarioMonthlyAmount = Number(scenarioSettings.monthlyInvestment)
  const monthlyAmount = nonNegative(
    Number.isFinite(scenarioMonthlyAmount) ? scenarioMonthlyAmount : monthlyContribution,
  )
  const years = horizonYears[scenarioSettings.horizon] ?? horizonYears[horizon] ?? 1
  const months = years * 12
  const riskTolerance = scenarioSettings.riskTolerance
  const weightedAnnualRate = allocation.reduce(
    (weightedRate, asset) =>
      weightedRate +
      (nonNegative(asset.percentage) / 100) * (illustrativeAnnualRates[asset.key] ?? 0),
    0,
  )
  const annualRate = clamp(
    weightedAnnualRate +
      (profileAdjustment[riskProfile] ?? 0) +
      (riskAdjustment[riskTolerance] ?? 0),
    0.5,
    8,
  ) / 100
  const monthlyRate = annualRate / 12
  const growthFactor = (1 + monthlyRate) ** months
  const contributionValue =
    monthlyRate === 0
      ? monthlyAmount * months
      : monthlyAmount * ((growthFactor - 1) / monthlyRate)
  const totalContributions = initialAmount + monthlyAmount * months
  const estimatedFinalValue = initialAmount * growthFactor + contributionValue
  const estimatedProfit = estimatedFinalValue - totalContributions
  const roiPercent =
    totalContributions > 0 ? (estimatedProfit / totalContributions) * 100 : 0
  const largestAllocation = Math.max(0, ...allocation.map((asset) => asset.percentage))
  const diversificationBonus = largestAllocation <= 50 ? 5 : largestAllocation <= 70 ? 2 : 0
  const monthlyContributionBonus = Math.min(monthlyAmount / 250, 8)
  const successScore =
    Math.round(
      clamp(
        (successBase[riskTolerance] ??
          successBase[riskProfile === 'conservative' ? 'Χαμηλή' : 'Μέτρια']) +
          Math.min(years * 2, 20) +
          diversificationBonus +
          monthlyContributionBonus,
        40,
        90,
      ) * 10,
    ) / 10

  return {
    totalContributions: Math.round(totalContributions * 100) / 100,
    roiPercent: Math.round(roiPercent * 10) / 10,
    successScore,
    estimatedProfit: Math.round(estimatedProfit * 100) / 100,
    estimatedFinalValue: Math.round(estimatedFinalValue * 100) / 100,
  }
}
