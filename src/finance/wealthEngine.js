export function calculateXIRR(cashflows, guess = 0.12) {
  // cashflows: [{ amount: negative for outflow, positive for inflow, date: Date }]
  if (!cashflows || cashflows.length < 2) return null;
  const t0 = cashflows[0].date.getTime();
  const yearFrac = (d) => (d.getTime() - t0) / (365.25 * 24 * 3600 * 1000);

  let rate = guess;
  for (let iter = 0; iter < 60; iter++) {
    let f = 0;
    let df = 0;
    for (const cf of cashflows) {
      const t = yearFrac(cf.date);
      const base = Math.pow(1 + rate, t);
      if (!Number.isFinite(base) || base <= 0) return null;
      f += cf.amount / base;
      df += (-t * cf.amount) / (base * (1 + rate));
    }
    if (Math.abs(f) < 1e-6) return rate;
    if (df === 0) break;
    const next = rate - f / df;
    if (next <= -0.95 || !Number.isFinite(next)) break;
    rate = next;
  }
  return null;
}

export function applyPostTax({ grossProfit, assetClass, holdingYears, taxSlabPct = 30 }) {
  const safeProfit = Math.max(0, grossProfit);
  let tax = 0;
  let rule = 'Illustrative';

  if (assetClass === 'EQUITY') {
    if (holdingYears >= 1) {
      const taxable = Math.max(0, safeProfit - 125000);
      tax = taxable * 0.125;
      rule = 'Equity LTCG 12.5% (>1Y, ₹1.25L exempt)';
    } else {
      tax = safeProfit * 0.2;
      rule = 'Equity STCG 20% (<1Y)';
    }
  } else if (assetClass === 'FD') {
    tax = safeProfit * (taxSlabPct / 100);
    rule = `FD Interest Slab ${taxSlabPct}%`;
  } else {
    tax = safeProfit * (holdingYears >= 3 ? 0.125 : taxSlabPct / 100);
    rule = holdingYears >= 3 ? 'Debt/MF 12.5% (illustrative)' : `Slab ${taxSlabPct}%`;
  }

  return {
    tax: Math.round(tax),
    netProfit: Math.round(safeProfit - tax),
    rule,
  };
}

export function simulateSeries({
  mode = 'SIP',
  amount,
  annualRate,
  years,
  stepUpPct = 0,
  inflationPct = 0,
  crashYear = 0, // 0 = none, 1 = Y1 crash, 5 = Y5 crash
  crashDropPct = 20,
}) {
  const realRate = Math.max(-50, annualRate - inflationPct);
  const cashflows = [];
  const startDate = new Date('2026-01-01');

  let sip = amount;
  let invested = 0;
  let value = mode === 'LUMPSUM' ? amount : 0;
  if (mode === 'LUMPSUM') {
    invested = amount;
    cashflows.push({ amount: -amount, date: startDate });
  }

  const rows = [
    {
      year: 0,
      label: 'Start',
      invested: Math.round(invested),
      value: Math.round(value),
      profit: 0,
    },
  ];

  for (let y = 1; y <= years; y++) {
    const rMonthly = realRate / 100 / 12;
    for (let m = 1; m <= 12; m++) {
      if (mode === 'SIP') {
        invested += sip;
        value = (value + sip) * (1 + rMonthly);
        const cfDate = new Date(startDate);
        cfDate.setMonth(cfDate.getMonth() + (y - 1) * 12 + (m - 1));
        cashflows.push({ amount: -sip, date: cfDate });
      } else {
        value = value * (1 + rMonthly);
      }
    }

    if (crashYear === y) {
      value = value * (1 - crashDropPct / 100);
    }

    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + y);

    rows.push({
      year: y,
      label: `${y}Y`,
      invested: Math.round(invested),
      value: Math.round(value),
      profit: Math.round(value - invested),
      _endDate: endDate,
    });

    if (mode === 'SIP' && stepUpPct > 0) {
      sip = sip * (1 + stepUpPct / 100);
    }
  }

  const finalRow = rows[rows.length - 1];
  const terminalFlows = [
    ...cashflows,
    { amount: finalRow.value, date: finalRow._endDate || new Date() },
  ];
  const xirr = calculateXIRR(terminalFlows);

  return {
    rows: rows.map(({ _endDate, ...rest }) => rest),
    invested: finalRow.invested,
    value: finalRow.value,
    profit: finalRow.profit,
    xirrPct: xirr !== null ? Number((xirr * 100).toFixed(2)) : null,
  };
}

export function computePortfolioDiagnostics(holdings, targetWeights = { EQUITY: 0.5, MF: 0.3, GOLD: 0.2 }) {
  const enriched = holdings.map((h) => {
    const marketValue = h.qty * h.currentPrice;
    const costBasis = h.qty * h.avgBuyPrice;
    const unrealizedPnl = marketValue - costBasis;
    return { ...h, marketValue, costBasis, unrealizedPnl };
  });

  const totalValue = enriched.reduce((sum, h) => sum + h.marketValue, 0) || 1;
  const sorted = [...enriched].sort((a, b) => b.marketValue - a.marketValue);
  const top2SharePct = Number(
    (((sorted[0]?.marketValue || 0) + (sorted[1]?.marketValue || 0)) / totalValue * 100).toFixed(1)
  );

  // Herfindahl-Hirschman Index (HHI) normalized diversification score
  const weightsByClass = {};
  const weightsBySector = {};
  for (const h of enriched) {
    const w = h.marketValue / totalValue;
    weightsByClass[h.assetClass] = (weightsByClass[h.assetClass] || 0) + w;
    weightsBySector[h.sector || 'General'] = (weightsBySector[h.sector || 'General'] || 0) + w;
  }

  const hhi = Object.values(weightsByClass).reduce((s, w) => s + w * w, 0);
  const diversificationScore = Math.round((1 - hhi) * 100);

  const driftByClass = Object.keys(targetWeights).map((cls) => {
    const actualPct = Number(((weightsByClass[cls] || 0) * 100).toFixed(1));
    const targetPct = Number((targetWeights[cls] * 100).toFixed(1));
    return {
      assetClass: cls,
      actualPct,
      targetPct,
      driftPct: Number((actualPct - targetPct).toFixed(1)),
    };
  });

  const maxDrawdownPct = Number(
    Math.min(0, ...enriched.map((h) => ((h.currentPrice - h.peakPrice) / (h.peakPrice || h.currentPrice)) * 100)).toFixed(1)
  );

  return {
    totalValue: Math.round(totalValue),
    top2SharePct,
    concentrationWarning: top2SharePct >= 65,
    diversificationScore,
    maxDrawdownPct,
    sectorWeights: weightsBySector,
    driftByClass,
  };
}