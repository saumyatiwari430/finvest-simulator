import React from 'react';
import SelectMenu from './SelectMenu';

export default function SimulatorControls({
  assets,
  mode,
  setMode,
  selectedAsset,
  setSelectedAsset,
  amount,
  setAmount,
  rate,
  setRate,
  years,
  setYears,
  stepUpEnabled,
  setStepUpEnabled,
  stepUpRate,
  setStepUpRate,
  inflationEnabled,
  setInflationEnabled,
  inflationRate,
  setInflationRate,
  goalAmount,
  setGoalAmount,
  requiredSip,
  formatMoney,
}) {
  const assetOptions = assets.map((asset) => ({
    value: asset.id,
    label: `${asset.name} • ${asset.cagr}% p.a.`,
  }));

  const handleAssetChange = (assetId) => {
    const asset = assets.find((a) => a.id === assetId);
    if (asset) {
      setSelectedAsset(asset);
      setRate(asset.cagr);
    }
  };

  const sourceParts = selectedAsset.returnSource
    ? selectedAsset.returnSource
        .split('|')
        .map((part) => part.trim())
        .filter(Boolean)
    : [
        `Last 10Y Avg Return: ${selectedAsset.cagr}%`,
        `Source: ${selectedAsset.source || 'Benchmark'}`,
      ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-300 dark:border-slate-700 space-y-5 min-w-0">
      <div className="grid grid-cols-3 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-300 dark:border-slate-700 gap-1">
        {[
          { id: 'SIP', label: 'SIP' },
          { id: 'LUMPSUM', label: 'Lumpsum' },
          { id: 'GOAL', label: 'Goal' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setMode(item.id);
              if (item.id === 'SIP') setAmount(10000);
              if (item.id === 'LUMPSUM') setAmount(100000);
            }}
            className={`py-2 px-2 text-xs sm:text-sm font-bold tracking-[0.03em] whitespace-nowrap rounded-lg transition-all ${
              mode === item.id
                ? 'bg-teal-700 text-white shadow'
                : 'text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-700/70'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
          Select Fund / Stock
        </label>
        <SelectMenu
          ariaLabel="Select fund or stock"
          value={selectedAsset.id}
          onChange={handleAssetChange}
          options={assetOptions}
          className="w-full min-w-0"
        />

        <div className="why-return-box rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="label text-teal-800 dark:text-teal-400 shrink-0">
            Why this return?
          </span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {sourceParts.map((part, idx) => (
              <React.Fragment key={`${part}-${idx}`}>
                {idx > 0 && (
                  <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
                    |
                  </span>
                )}
                <span className="break-words">{part}</span>
              </React.Fragment>
            ))}
          </span>
        </div>
      </div>

      {mode === 'GOAL' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Target Goal
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 border border-slate-300 dark:border-slate-600 font-bold text-xs tabular-nums shrink-0">
              {formatMoney(goalAmount)}
            </span>
          </div>
          <input
            type="range"
            min={200000}
            max={10000000}
            step={100000}
            value={goalAmount}
            onChange={(e) => setGoalAmount(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
          <div className="rounded-xl bg-teal-50 dark:bg-slate-800 border border-teal-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 flex items-center justify-between gap-2">
            <span className="font-semibold">Required Monthly SIP:</span>
            <strong className="font-bold text-teal-800 dark:text-teal-300 tabular-nums">
              {formatMoney(requiredSip)}/mo
            </strong>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {mode === 'SIP' ? 'Monthly Investment' : 'One-Time Amount'}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-800 dark:text-teal-300 border border-slate-300 dark:border-slate-600 font-bold text-xs tabular-nums shrink-0">
              {formatMoney(amount)}
            </span>
          </div>
          <input
            type="range"
            min={mode === 'SIP' ? 1000 : 10000}
            max={mode === 'SIP' ? 100000 : 2500000}
            step={mode === 'SIP' ? 1000 : 10000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Expected Return (p.a.)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-teal-300 border border-slate-300 dark:border-slate-600 font-bold text-xs tabular-nums shrink-0">
            {rate}%
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={30}
          step={0.5}
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
          className="w-full cursor-pointer"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Time Period
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 font-bold text-xs tabular-nums shrink-0">
            {years} {years === 1 ? 'Year' : 'Years'}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={25}
          step={1}
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
          className="w-full cursor-pointer"
        />
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
        {mode !== 'LUMPSUM' && (
          <div className="space-y-2">
            <label className="flex items-center justify-between cursor-pointer gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Annual Step-Up SIP (+{stepUpRate}%)
              </span>
              <input
                type="checkbox"
                checked={stepUpEnabled}
                onChange={(e) => setStepUpEnabled(e.target.checked)}
                className="w-4 h-4 shrink-0"
              />
            </label>
            {stepUpEnabled && (
              <input
                type="range"
                min={5}
                max={25}
                step={5}
                value={stepUpRate}
                onChange={(e) => setStepUpRate(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
            )}
          </div>
        )}

        <div className="space-y-2">
          <label className="flex items-center justify-between cursor-pointer gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Inflation Adjusted ({inflationRate}%)
            </span>
            <input
              type="checkbox"
              checked={inflationEnabled}
              onChange={(e) => setInflationEnabled(e.target.checked)}
              className="w-4 h-4 shrink-0"
            />
          </label>
          {inflationEnabled && (
            <input
              type="range"
              min={3}
              max={10}
              step={0.5}
              value={inflationRate}
              onChange={(e) => setInflationRate(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          )}
        </div>
      </div>
    </div>
  );
}