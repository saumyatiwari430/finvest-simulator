import React from 'react';

export const ASSET_CLASSES = [
  {
    id: 'EQUITY',
    title: 'Equity / Stocks',
    risk: 'High Risk',
    range: '12–14% return',
    rate: 13.0,
    volatility: 18,
    note: 'Long-term wealth creator; high drawdowns possible',
  },
  {
    id: 'MF',
    title: 'Mutual Funds',
    risk: 'Medium Risk',
    range: '10–12% return',
    rate: 11.5,
    volatility: 12,
    note: 'Diversified active/index exposure with compounding',
  },
  {
    id: 'GOLD',
    title: 'Gold',
    risk: 'Low Risk',
    range: '8–9% return',
    rate: 8.5,
    volatility: 9,
    note: 'Hedges inflation & currency/macro shocks',
  },
  {
    id: 'FD',
    title: 'FD / Debt',
    risk: 'Safe',
    range: '6–7% return',
    rate: 6.5,
    volatility: 2,
    note: 'Capital preservation & predictable liquidity',
  },
];

export default function AssetCards({ selectedClassId, onSelectClass }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {ASSET_CLASSES.map((item) => {
        const active = selectedClassId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectClass(item)}
            className={`text-left rounded-2xl p-4 border transition-all min-w-0 ${
              active
                ? 'bg-[#CA6180] text-white border-[#CA6180] shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-[#9ED3DC]/60 dark:border-slate-800 hover:border-[#CA6180]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-bold truncate">{item.title}</span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  active
                    ? 'bg-white/20 text-[#F7FFE0]'
                    : 'bg-[#F7FFE0] dark:bg-slate-800 text-[#CA6180]'
                }`}
              >
                {item.rate}%
              </span>
            </div>
            <p className={`text-xs font-semibold ${active ? 'text-[#F7FFE0]' : 'text-slate-500 dark:text-slate-400'}`}>
              {item.risk} • {item.range}
            </p>
            <p className={`text-[11px] mt-1.5 leading-snug ${active ? 'text-white/90' : 'text-slate-600 dark:text-slate-300'}`}>
              {item.note}
            </p>
          </button>
        );
      })}
    </div>
  );
}