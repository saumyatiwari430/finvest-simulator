import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, ArrowRightCircle } from './Icons';
import { ResponsiveContainer, LineChart, Line, YAxis } from 'recharts';
import SelectMenu from './SelectMenu';

const FILTER_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Mutual Fund', label: 'Mutual Fund' },
  { value: 'Stock', label: 'Stock' },
  { value: 'Commodity', label: 'Commodity' },
  { value: 'Crypto', label: 'Crypto' },
];

export default function Watchlist({ assets, isLive, onSelectForSip, formatMoney }) {
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('finvest_watchlist_v2');
      return saved ? JSON.parse(saved) : ['NIFTY50', 'TCS', 'PARAG'];
    } catch {
      return ['NIFTY50', 'TCS', 'PARAG'];
    }
  });
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('finvest_watchlist_v2', JSON.stringify(watchlist));
    } catch {
      // ignore storage errors
    }
  }, [watchlist]);

  const toggleAsset = (id) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const displayName = (asset) => {
    if (asset.id === 'BTC') {
      return isLive ? 'Bitcoin (Ref)' : 'Bitcoin (Demo Feed)';
    }
    return asset.name;
  };

  const filteredAssets = assets.filter((a) => {
    const label = displayName(a).toLowerCase();
    const matchText = label.includes(search.toLowerCase());
    const matchType = filterType === 'All' || a.type === filterType;
    return matchText && matchType;
  });

  const savedItems = assets.filter((a) => watchlist.includes(a.id));

  const triggerSip = (item) => {
    onSelectForSip({ ...item, name: displayName(item) });
    setNotice(`Loaded ${displayName(item)}`);
    setTimeout(() => setNotice(''), 2200);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-300 dark:border-slate-700 space-y-5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-base font-bold tracking-normal text-slate-900 dark:text-white">
            Smart Watchlist ({savedItems.length})
          </h2>
          {notice && (
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
              {notice}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search stock/fund..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <SelectMenu
            ariaLabel="Filter watchlist by asset type"
            value={filterType}
            onChange={setFilterType}
            options={FILTER_OPTIONS}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filteredAssets.map((asset) => {
          const added = watchlist.includes(asset.id);
          const label = displayName(asset);
          return (
            <button
              key={asset.id}
              type="button"
              onClick={() => toggleAsset(asset.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition whitespace-nowrap ${
                added
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-teal-700 dark:border-teal-700'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              <Plus className={`w-3.5 h-3.5 ${added ? 'rotate-45' : ''} transition shrink-0`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {savedItems.map((item) => {
          const label = displayName(item);
          const series = item.sparkline.map((v, i) => ({ i, v }));
          const minV = Math.min(...item.sparkline);
          const maxV = Math.max(...item.sparkline);
          const pad = Math.max((maxV - minV) * 0.25, 0.01);

          return (
            <div
              key={item.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {label}
                </p>
                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                  {item.type}
                </span>
              </div>

              <div className="w-28 h-11 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={series}>
                    <YAxis domain={[minV - pad, maxV + pad]} hide />
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke={item.change >= 0 ? '#0f766e' : '#be123c'}
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3.5 shrink-0">
                <div className="text-right min-w-[96px] space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                    {formatMoney(item.price)}
                  </p>
                  <p
                    className={`text-xs font-semibold tabular-nums ${
                      item.change >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {item.change >= 0 ? '+' : ''}
                    {item.change}%
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => triggerSip(item)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-xs font-semibold text-teal-900 dark:bg-slate-800 dark:text-teal-300 border border-teal-300 dark:border-slate-700 transition whitespace-nowrap"
                >
                  <ArrowRightCircle className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" /> SIP
                </button>

                <button
                  type="button"
                  onClick={() => toggleAsset(item.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700"
                  aria-label="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}