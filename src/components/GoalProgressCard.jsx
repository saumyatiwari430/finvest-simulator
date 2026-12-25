import React from 'react';

export default function GoalProgressCard({
  mode,
  goalAmount,
  totalValue,
  years,
  requiredSip,
  formatMoney,
}) {
  const target = mode === 'GOAL' ? goalAmount : Math.max(goalAmount, 1000000);
  const roundedValue = Math.round(totalValue || 0);
  const roundedTarget = Math.max(1, Math.round(target || 0));
  const progressPct = Math.min(100, Math.max(0, Math.round((roundedValue / roundedTarget) * 100)));
  const gap = progressPct >= 100 ? 0 : Math.max(0, roundedTarget - roundedValue);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-300 dark:border-slate-700 space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold tracking-[0.035em] text-slate-900 dark:text-white whitespace-nowrap">
          Goal Readiness
        </h3>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-900 border border-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800 tabular-nums whitespace-nowrap shrink-0">
          {`${progressPct}%`}
        </span>
      </div>

      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-teal-700 dark:bg-teal-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums gap-2">
        <span className="truncate whitespace-nowrap">
          Projected: <strong className="font-bold text-slate-900 dark:text-white">{formatMoney(roundedValue)}</strong>
        </span>
        <span className="truncate whitespace-nowrap">
          Target: <strong className="font-bold text-slate-900 dark:text-white">{formatMoney(roundedTarget)}</strong>
        </span>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed tabular-nums">
        {gap > 0 ? (
          <>
            Shortfall over <span className="whitespace-nowrap">{`${years}Y`}</span>:{' '}
            <strong className="font-bold text-rose-700 dark:text-rose-400 whitespace-nowrap">{formatMoney(gap)}</strong>. Est. SIP needed:{' '}
            <strong className="font-bold whitespace-nowrap">{`${formatMoney(requiredSip)}/mo`}</strong>.
          </>
        ) : (
          <>
            Shortfall over <span className="whitespace-nowrap">{`${years}Y`}</span>:{' '}
            <strong className="font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">{formatMoney(0)}</strong>{' '}
            (Target met). Suggested SIP: <strong className="font-bold whitespace-nowrap">{`${formatMoney(requiredSip)}/mo`}</strong>.
          </>
        )}
      </p>
    </div>
  );
}