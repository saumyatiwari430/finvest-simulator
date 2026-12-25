import React from 'react';
import { Sparkles } from './Icons';

export default function QuickInsights({
  mode,
  rate,
  inflationEnabled,
  inflationRate,
  stepUpEnabled,
  stepUpRate,
  requiredSip,
  formatMoney,
}) {
  const realRate = Math.max(0.5, rate - inflationRate).toFixed(1);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-300 dark:border-slate-700 space-y-3 min-w-0">
      <div className="flex items-center gap-2">
        <span className="p-1.5 rounded-lg bg-[#9ED3DC]/40 text-slate-900 dark:text-[#9ED3DC]">
          <Sparkles className="w-4 h-4 shrink-0" />
        </span>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Quick Insights
        </h3>
      </div>

      <ul className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 break-words">
        {mode === 'GOAL' && (
          <li>
            • Target corpus requires approximately{' '}
            <strong className="text-[#962d4e] dark:text-[#FCB7C7] tabular-nums">
              {formatMoney(requiredSip)}/month
            </strong>{' '}
            in SIP contributions.
          </li>
        )}
        <li title="Scenario adjustments use additive p.a. spreads: Bull = Base + 3.5%, Crash = Base - 4.0% (with -20% terminal shock)">
          • <strong>Real Return:</strong>{' '}
          <span className="underline decoration-dotted cursor-help">{rate.toFixed(1)}%</span> nominal − {inflationRate}% inflation ={' '}
          <strong className="text-[#962d4e] dark:text-[#FCB7C7] tabular-nums">
            {realRate}%
          </strong>{' '}
          {inflationEnabled ? '(Active in projection)' : '(Enable toggle to apply)'}.
        </li>
        {stepUpEnabled && mode !== 'LUMPSUM' && (
          <li>
            • <strong>Step-Up Effect:</strong> Increasing SIP by +{stepUpRate}% annually compounds faster than a flat schedule.
          </li>
        )}
        <li>
          • <strong>Benchmarking:</strong> Toggle <em>Compare vs Gold &amp; FD</em> above the chart to evaluate risk-adjusted spread.
        </li>
      </ul>
    </div>
  );
}