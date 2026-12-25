import React from 'react';
import { TrendingUp, Sun, Moon, Download } from './Icons';

export default function Navbar({
  darkMode,
  setDarkMode,
  currency,
  setCurrency,
  provenanceMeta,
  onDownloadPDF,
}) {
  const isVerified = provenanceMeta?.provenance === 'LIVE_VERIFIED';
  const badgeLabel = isVerified ? 'LIVE CRYPTO REF' : 'SIMULATED FALLBACK';

  const formattedTime = provenanceMeta?.asOf
    ? new Date(provenanceMeta.asOf).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '--:--';

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-300 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-slate-900 text-[#F7FFE0] border border-[#CA6180] shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-none whitespace-nowrap">
                FinVest <span className="text-[#962d4e] dark:text-[#FCB7C7]">Pro</span>
              </h1>
              <span
                title={provenanceMeta?.note || 'Data provenance status'}
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
                  isVerified
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-700'
                    : 'bg-[#FCB7C7]/55 text-[#7d223f] border-[#CA6180]/50 dark:bg-slate-800 dark:text-[#FCB7C7] dark:border-[#CA6180]/50'
                }`}
              >
                {badgeLabel} • {formattedTime}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
              {provenanceMeta?.note || 'Not a live NSE/BSE feed'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCurrency(currency === 'INR' ? 'USD' : 'INR')}
            className="px-3 py-1.5 rounded-xl bg-[#F7FFE0] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-[#F7FFE0] hover:bg-[#9ED3DC]/30 transition whitespace-nowrap"
          >
            {currency === 'INR' ? '₹ INR' : '$ USD'}
          </button>

          <button
            type="button"
            onClick={onDownloadPDF}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#962d4e] hover:bg-[#7d223f] text-white text-xs font-bold transition whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Report</span>
          </button>

          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-[#F7FFE0] border border-slate-300 dark:border-slate-700 transition"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}