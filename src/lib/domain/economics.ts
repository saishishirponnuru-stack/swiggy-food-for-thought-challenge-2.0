export type Economics = {
  ordersPerDay: number;
  aovPaise: number;
  workingDays: number;
  monthsPerYear: number;
  capture: number;
  incrementalShare: number;
  commission: number;
  subscriptionPaise: number;
  paymentRate: number;
  supportPaisePerOrder: number;
  fixedPaise: number;
  onboardingPaise: number;
  amortizationMonths: number;
  rewardsRate?: number;
  platformRewardShare?: number;
  merchantMargin?: number;
};
export const example: Economics = {
  ordersPerDay: 300,
  aovPaise: 6500,
  workingDays: 22,
  monthsPerYear: 9,
  capture: 1,
  incrementalShare: 0.05,
  commission: 0.03,
  subscriptionPaise: 0,
  paymentRate: 0.01,
  supportPaisePerOrder: 200,
  fixedPaise: 800000,
  onboardingPaise: 1200000,
  amortizationMonths: 12,
  rewardsRate: 0.02,
  platformRewardShare: 1,
  merchantMargin: 0.3,
};
export function economics(v: Economics) {
  const orders = v.ordersPerDay * v.workingDays * v.capture,
    gov = Math.round(orders * v.aovPaise),
    commission = Math.round(gov * v.commission),
    revenue = commission + v.subscriptionPaise,
    payment = Math.round(gov * v.paymentRate),
    support = Math.round(orders * v.supportPaisePerOrder),
    onboarding = Math.round(v.onboardingPaise / v.amortizationMonths),
    rewards = Math.round(gov * (v.rewardsRate ?? 0)),
    platformRewards = Math.round(rewards * (v.platformRewardShare ?? 1)),
    merchantRewards = rewards - platformRewards,
    contribution = revenue - payment - support - v.fixedPaise - onboarding - platformRewards,
    perOrder =
      v.aovPaise *
        (v.commission - v.paymentRate - (v.rewardsRate ?? 0) * (v.platformRewardShare ?? 1)) -
      v.supportPaisePerOrder;
  return {
    orders,
    gov,
    incrementalGov: Math.round(gov * v.incrementalShare),
    commission,
    revenue,
    payment,
    support,
    onboarding,
    contribution,
    annualContribution: contribution * v.monthsPerYear,
    merchantCommission: commission,
    rewards,
    platformRewards,
    merchantRewards,
    merchantReceipts: gov - commission - merchantRewards,
    merchantContribution: Math.round(gov * (v.merchantMargin ?? 0)) - commission - merchantRewards,
    breakEvenDaily:
      perOrder > 0 && v.capture > 0
        ? Math.max(
            0,
            (v.fixedPaise + onboarding - v.subscriptionPaise) /
              (perOrder * v.workingDays * v.capture),
          )
        : null,
  };
}
export function forecast(sales: number[], confirmed = 0) {
  if (sales.length < 3)
    return {
      estimate: confirmed,
      low: confirmed,
      high: null,
      source: 'Sparse data: confirmed orders only',
    };
  const window = sales.slice(-7),
    mean = window.reduce((s, v) => s + v, 0) / window.length,
    variance = window.reduce((s, v) => s + (v - mean) ** 2, 0) / window.length;
  return {
    estimate: Math.max(confirmed, Math.round(mean)),
    low: Math.max(confirmed, Math.floor(mean - 2 * Math.sqrt(variance))),
    high: Math.ceil(Math.max(confirmed, mean + 2 * Math.sqrt(variance))),
    source:
      'Trailing seven observed fulfilled-sales days; descriptive spread, not a calibrated prediction interval',
  };
}
