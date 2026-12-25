import React, { useState, useEffect } from 'react';

export default function ExpenseTracker({ formatMoney, onUseSuggestedSip }) {
  const [salary, setSalary] = useState(() => Number(localStorage.getItem('fv_salary') || 50000));
  const [rent, setRent] = useState(() => Number(localStorage.getItem('fv_rent') || 10000));
  const [food, setFood] = useState(() => Number(localStorage.getItem('fv_food') || 8000));
  const [shopping, setShopping] = useState(() => Number(localStorage.getItem('fv_shopping') || 5000));

  useEffect(() => {
    localStorage.setItem('fv_salary', String(salary));
    localStorage.setItem('fv_rent', String(rent));
    localStorage.setItem('fv_food', String(food));
    localStorage.setItem('fv_shopping', String(shopping));
  }, [salary, rent, food, shopping]);

  const needs = rent + food;
  const wants = shopping;
  const surplus = Math.max(0, salary - needs - wants);
  const suggestedSip = Math.round(surplus * 0.55);
  const emergencyBuffer = Math.max(0, surplus - suggestedSip);

  const needsPct = salary > 0 ? Math.round((needs / salary) * 100) : 0;
  const wantsPct = salary > 0 ? Math.round((wants / salary) * 100) : 0;
  const savingsPct = salary > 0 ? Math.max(0, 100 - needsPct - wantsPct) : 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-[#9ED3DC]/50 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Monthly Expense Tracker (50-30-20)
        </h2>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#9ED3DC]/30 text-slate-900 dark:text-[#9ED3DC] tabular-nums">
          Surplus: {formatMoney(surplus)}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        {[
          { label: 'Salary', val: salary, set: setSalary },
          { label: 'Rent', val: rent, set: setRent },
          { label: 'Food', val: food, set: setFood },
          { label: 'Shopping', val: shopping, set: setShopping },
        ].map((f) => (
          <label key={f.label} className="space-y-1">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">{f.label}</span>
            <input
              type="number"
              min={0}
              step={500}
              value={f.val}
              onChange={(e) => f.set(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-[#9ED3DC]/70 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold tabular-nums"
            />
          </label>
        ))}
      </div>

      <div className="rounded-xl bg-[#F7FFE0]/75 dark:bg-slate-800/80 p-4 border border-[#9ED3DC]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <p className="text-slate-800 dark:text-slate-100 font-semibold">
            Safe SIP Capacity: <strong className="text-[#CA6180] tabular-nums">{formatMoney(suggestedSip)}/mo</strong> • Emergency Buffer: <strong className="tabular-nums">{formatMoney(emergencyBuffer)}/mo</strong>
          </p>
          <p className="text-slate-600 dark:text-slate-300 tabular-nums">
            Your Split: <strong>{needsPct}% Needs</strong> (Target 50%) • <strong>{wantsPct}% Wants</strong> (Target 30%) • <strong>{savingsPct}% Savings</strong> (Target 20%)
          </p>
        </div>
        <button
          type="button"
          onClick={() => onUseSuggestedSip(suggestedSip)}
          className="px-3.5 py-2 rounded-xl bg-[#9ED3DC]/45 hover:bg-[#9ED3DC]/70 text-slate-900 dark:text-white font-bold transition"
        >
          Use in SIP
        </button>
      </div>
    </div>
  );
}