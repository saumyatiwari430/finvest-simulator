import React from 'react';
import { ShieldCheck } from './Icons';

export default function StressTestBar({ scenario, setScenario, diversificationScore, riskLabel }) {
  const options = [
    {
      id: 'CRASH',
      label: 'Crash (-4% p.a. / -20%)',
      title: 'Reduces annual return by 4% p.a. and applies a -20% terminal shock',
      activeClass: 'bg-rose-700 text-white border-rose-800 shadow-sm',
    },
    {
      id: 'BASE',
      label: 'Base Case',
      title: 'Uses the selected asset expected CAGR without spread adjustment',
      activeClass: 'bg-slate-900 text-white border-slate-900 dark:bg-teal-600 dark:border-teal-600 shadow-sm',
    },
    {
      id: 'BULL',
      label: 'Bull (+3.5% p.a.)',
      title: 'Additive spread: Expected CAGR + 3.5% p.a.',
      activeClass: 'bg-emerald-700 text-white border-emerald-800 shadow-sm',
    },
  ];

  const riskBadgeClass =
    riskLabel === 'High'
      ? 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700'
      : 'bg-slate-100 text-slate-900 border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-300 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.06em] text-slate-700 dark:text-slate-300 mr-1">
          Stress Test:
        </span>
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            title={opt.title}
            onClick={() => setScenario(opt.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-[0.03em] transition border whitespace-nowrap ${
              scenario === opt.id
                ? opt.activeClass
                : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-bold tracking-[0.03em] whitespace-nowrap ${riskBadgeClass}`}>
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          Risk: {riskLabel}
        </span>
        <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-900 border border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600 font-bold tracking-[0.03em] tabular-nums whitespace-nowrap">
          Diversification: {diversificationScore}/100
        </span>
      </div>
    </div>
  );
}