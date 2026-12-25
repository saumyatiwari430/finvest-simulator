import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Trophy, AlertCircle } from './Icons';
import SelectMenu from './SelectMenu';

export default function MyPortfolio({ assets, formatMoney }) {
  const [holdings, setHoldings] = useState(() => {
    try {
      const saved = localStorage.getItem('finvest_holdings');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 'TCS', qty: 2, buyPrice: 3800 },
            { id: 'RELIANCE', qty: 5, buyPrice: 1350 },
          ];
    } catch {
      return [];
    }
  });

  const [assetId, setAssetId] = useState(assets[0]?.id || 'NIFTY50');
  const [qty, setQty] = useState(1);
  const [buyPrice, setBuyPrice] = useState(assets[0]?.price || 245.5);

  useEffect(() => {
    try {
      localStorage.setItem('finvest_holdings', JSON.stringify(holdings));
    } catch {
      // ignore storage errors
    }
  }, [holdings]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (Number(qty) <= 0 || Number(buyPrice) <= 0) return;
    setHoldings((prev) => [
      ...prev,
      { id: assetId, qty: Number(qty), buyPrice: Number(buyPrice) },
    ]);
  };

  const assetOptions = assets.map((a) => ({ value: a.id, label: a.name }));

  const enriched = holdings.map((h, idx) => {
    const asset = assets.find((a) => a.id === h.id) || assets[0];
    const invested = h.qty * h.buyPrice;
    const estFee = Math.round(invested * 0.0015);
    const current = h.qty * asset.price;
    const grossPnl = current - invested;
    const netPnl = grossPnl - estFee;
    const grossPct = invested > 0 ? (grossPnl / invested) * 100 : 0;
    return { ...h, idx, asset, invested, estFee, current, grossPnl, netPnl, grossPct };
  });

  const totalInvested = enriched.reduce((s, x) => s + x.invested, 0);
  const totalCurrent = enriched.reduce((s, x) => s + x.current, 0);
  const totalFees = enriched.reduce((s, x) => s + x.estFee, 0);
  const totalGrossPnl = totalCurrent - totalInvested;
  const totalNetPnl = totalGrossPnl - totalFees;

  const sorted = [...enriched].sort((a, b) => b.grossPct - a.grossPct);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-300 dark:border-slate-700 space-y-5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base font-bold tracking-normal text-slate-900 dark:text-white">
            My Portfolio Tracker
          </h2>
          <p
            title="Formula: Est. Fee = 0.15% of cost basis (illustrative brokerage + STT + DP allowance)"
            className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 tabular-nums cursor-help"
          >
            Gross P&amp;L: {totalGrossPnl >= 0 ? '+' : ''}
            {formatMoney(totalGrossPnl)} • Est. Fees (0.15% cost basis): {formatMoney(totalFees)}
          </p>
        </div>
        <span
          title="Net P&L = Gross P&L - Est. Fees (0.15% illustrative brokerage/STT/DP allowance)"
          className={`text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full tabular-nums border cursor-help whitespace-nowrap ${
            totalNetPnl >= 0
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          Net (Fee-Adj.) P&amp;L: {totalNetPnl >= 0 ? '+' : ''}
          {formatMoney(totalNetPnl)}
        </span>
      </div>

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
        <div className="sm:col-span-5 space-y-1.5 text-xs min-w-0">
          <span className="block font-semibold text-slate-700 dark:text-slate-300">Asset</span>
          <SelectMenu
            ariaLabel="Select holding asset"
            value={assetId}
            onChange={(val) => {
              const found = assets.find((a) => a.id === val);
              setAssetId(val);
              if (found) setBuyPrice(found.price);
            }}
            options={assetOptions}
            className="w-full min-w-0"
          />
        </div>

        <label className="sm:col-span-2 space-y-1.5 text-xs">
          <span className="block font-semibold text-slate-700 dark:text-slate-300">Quantity</span>
          <input
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm tabular-nums"
          />
        </label>

        <label className="sm:col-span-3 space-y-1.5 text-xs">
          <span className="block font-semibold text-slate-700 dark:text-slate-300">Avg Buy Price</span>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={buyPrice}
            onChange={(e) => setBuyPrice(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm tabular-nums"
          />
        </label>

        <button
          type="submit"
          className="sm:col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-teal-700 text-white text-xs font-semibold py-3 transition whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {enriched.length > 0 && best && worst && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center gap-2.5 text-emerald-950 dark:text-emerald-200">
            <Trophy className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span className="truncate leading-relaxed">
              <strong>Best (Gross):</strong> {best.asset.name} ({best.grossPct >= 0 ? '+' : ''}
              {best.grossPct.toFixed(1)}%)
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-slate-800 border border-rose-300 dark:border-slate-700 flex items-center gap-2.5 text-slate-900 dark:text-slate-200">
            <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
            <span className="truncate leading-relaxed">
              <strong>Worst (Gross):</strong> {worst.asset.name} ({worst.grossPct >= 0 ? '+' : ''}
              {worst.grossPct.toFixed(1)}%)
            </span>
          </div>
        </div>
      )}

      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {enriched.map((item) => (
          <div key={item.idx} className="py-3.5 flex items-center justify-between gap-4 text-sm">
            <div className="min-w-0 space-y-0.5">
              <p className="font-semibold text-slate-900 dark:text-white truncate">
                {item.asset.name}
              </p>
              <p
                title="0.15% illustrative brokerage + STT + DP allowance on cost basis"
                className="text-xs text-slate-600 dark:text-slate-400 tabular-nums cursor-help"
              >
                {item.qty} qty @ {formatMoney(item.buyPrice)} • Est. fee (0.15%): {formatMoney(item.estFee)}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right tabular-nums space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {formatMoney(item.current)}
                </p>
                <p
                  className={`text-xs font-semibold ${
                    item.grossPnl >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  Gross {item.grossPnl >= 0 ? '+' : ''}
                  {formatMoney(item.grossPnl)} ({item.grossPct.toFixed(1)}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHoldings(holdings.filter((_, i) => i !== item.idx))}
                className="p-1.5 text-slate-500 hover:text-rose-700"
                aria-label="Delete holding"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}