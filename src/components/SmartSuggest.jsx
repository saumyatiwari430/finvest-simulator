import React from 'react';
import { Sparkles } from './Icons';

const GOALS = [
  { id: 'CAR', label: 'Car Purchase', years: 3 },
  { id: 'HOME', label: 'Buy a Home', years: 10 },
  { id: 'EDU', label: "Child's Education", years: 15 },
  { id: 'RETIRE', label: 'Retirement Corpus', years: 25 },
];

export function getAllocationByYears(years) {
  if (years <= 2) {
    return {
      horizon: 'Short Term (0–2Y)',
      note: 'Short term me equity risk mat lo; capital safety priority hai.',
      equity: 0,
      mf: 0,
      gold: 20,
      fd: 80,
      blendedRate: 0.2 * 8.5 + 0.8 * 6.5,
    };
  }
  if (years <= 5) {
    return {
      horizon: 'Medium Term (3–5Y)',
      note: 'Balanced mix: inflation hedge + moderate growth.',
      equity: 0,
      mf: 40,
      gold: 30,
      fd: 30,
      blendedRate: 0.4 * 11.5 + 0.3 * 8.5 + 0.3 * 6.5,
    };
  }
  return {
    horizon: 'Long Term (5+Y)',
    note: 'Compounding runway available; equity/MF leads with gold & FD cushion.',
    equity: 35,
    mf: 35,
    gold: 20,
    fd: 10,
    blendedRate: 0.35 * 13.0 + 0.35 * 11.5 + 0.2 * 8.5 + 0.1 * 6.5,
  };
}

export default function SmartSuggest({
  goalId,
  setGoalId,
  goalYears,
  setGoalYears,
  targetCorpus,
  setTargetCorpus,
  requiredSip,
  onApplyPlan,
  formatMoney,
}) {
  const plan = getAllocationByYears(goalYears);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-[#9ED3DC]/50 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#CA6180]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Smart Suggest (Goal → Portfolio)
          </h2>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F7FFE0] dark:bg-slate-800 text-[#CA6180] border border-[#9ED3DC]/40">
          {plan.horizon} • Blended {plan.blendedRate.toFixed(1)}%
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          value={goalId}
          onChange={(e) => {
            const g = GOALS.find((x) => x.id === e.target.value);
            setGoalId(e.target.value);
            if (g) setGoalYears(g.years);
          }}
          className="rounded-xl border border-[#9ED3DC]/70 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm font-medium"
        >
          {GOALS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 rounded-xl border border-[#9ED3DC]/70 dark:border-slate-700 bg-[#F7FFE0]/40 dark:bg-slate-800 px-3 py-2 text-xs">
          <span className="text-slate-500">Years:</span>
          <input
            type="number"
            min={1}
            max={35}
            value={goalYears}
            onChange={(e) => setGoalYears(Math.max(1, Number(e.target.value)))}
            className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#9ED3DC]/70 dark:border-slate-700 bg-[#F7FFE0]/40 dark:bg-slate-800 px-3 py-2 text-xs">
          <span className="text-slate-500">Target:</span>
          <input
            type="number"
            min={100000}
            step={50000}
            value={targetCorpus}
            onChange={(e) => setTargetCorpus(Math.max(50000, Number(e.target.value)))}
            className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none tabular-nums"
          />
        </div>
      </div>

      <div className="rounded-xl bg-[#F7FFE0]/75 dark:bg-slate-800/80 border border-[#9ED3DC]/40 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 text-xs">
          <p className="font-bold text-slate-900 dark:text-white text-sm">
            Goal: {formatMoney(targetCorpus)} in {goalYears} Years
          </p>
          <p className="text-slate-700 dark:text-slate-300">
            Suggested Mix: <strong>{plan.equity}% Equity</strong>, <strong>{plan.mf}% MF</strong>,{' '}
            <strong>{plan.gold}% Gold</strong>, <strong>{plan.fd}% FD</strong>
          </p>
          <p className="text-slate-500 dark:text-slate-400">{plan.note}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="text-[11px] uppercase text-slate-500 font-semibold">Required SIP</p>
            <p className="text-lg font-bold text-[#CA6180] tabular-nums">
              {formatMoney(requiredSip)}/mo
            </p>
          </div>
          <button
            type="button"
            onClick={() => onApplyPlan(plan, requiredSip)}
            className="px-4 py-2 rounded-xl bg-[#CA6180] hover:bg-[#b5526f] text-white text-xs font-bold transition"
          >
            Apply Plan
          </button>
        </div>
      </div>
    </div>
  );
}