import React from 'react';
import { FileSpreadsheet } from './Icons';

export default function ProjectionTable({ data, formatMoney }) {
  const rows = data.filter((d) => d.year > 0);

  const exportCSV = () => {
    const headers = ['Year', 'Invested', 'Profit', 'TotalValue', 'Gold', 'FD'];
    const lines = [
      headers.join(','),
      ...rows.map((r) => [r.year, r.invested, r.profit, r.value, r.gold, r.fd].join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FinVest-Projection-Schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-300 dark:border-slate-700 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Year-by-Year Amortization &amp; Wealth Ledger
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Annual breakdown with CSV export
          </p>
        </div>
        <button
          type="button"
          onClick={exportCSV}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 text-xs font-semibold transition shrink-0"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" /> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700">
        <table className="w-full min-w-[620px] text-left border-collapse text-sm tabular-nums">
          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold border-b border-slate-300 dark:border-slate-700">
            <tr>
              <th className="py-3 px-4 whitespace-nowrap">Year</th>
              <th className="py-3 px-4 whitespace-nowrap">Invested</th>
              <th className="py-3 px-4 whitespace-nowrap">Est. Profit</th>
              <th className="py-3 px-4 whitespace-nowrap">Portfolio Value</th>
              <th className="py-3 px-4 whitespace-nowrap">vs FD</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
            {rows.map((r) => {
              const beatFd = (r.value || 0) - (r.fd || 0);
              const isProfit = (r.profit || 0) >= 0;
              return (
                <tr key={r.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    Year {r.year}
                  </td>
                  <td className="py-3 px-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {formatMoney(r.invested)}
                  </td>
                  <td
                    className={`py-3 px-4 font-bold whitespace-nowrap ${
                      isProfit
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isProfit ? '+' : ''}
                    {formatMoney(r.profit)}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {formatMoney(r.value)}
                  </td>
                  <td
                    className={`py-3 px-4 font-bold whitespace-nowrap ${
                      beatFd >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {beatFd >= 0 ? '+' : ''}
                    {formatMoney(beatFd)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}