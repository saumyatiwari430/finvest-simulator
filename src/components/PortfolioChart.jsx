import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export default function PortfolioChart({
  chartRef,
  data,
  compareMode,
  setCompareMode,
  formatMoney,
  selectedAssetName,
}) {
  const tickStyle = { fontSize: 12, fontWeight: 600, fill: '#475569' };

  return (
    <div
      ref={chartRef}
      className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-300 dark:border-slate-700 min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {compareMode ? 'Compare: Fund vs Gold vs FD' : 'Wealth Growth Projection'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Hover on any year to inspect exact invested vs portfolio value
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCompareMode(!compareMode)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition border whitespace-nowrap ${
            compareMode
              ? 'bg-teal-700 text-white border-teal-700'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {compareMode ? 'Showing Compare Mode' : 'Compare vs Gold & FD'}
        </button>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {compareMode ? (
            <LineChart data={data} margin={{ top: 14, right: 20, left: 12, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />
              <XAxis
                dataKey="label"
                interval={0}
                padding={{ left: 22, right: 18 }}
                tick={tickStyle}
                axisLine={{ stroke: '#64748b' }}
                tickLine={{ stroke: '#64748b' }}
              />
              <YAxis
                width={66}
                tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                tick={tickStyle}
                axisLine={{ stroke: '#64748b' }}
                tickLine={{ stroke: '#64748b' }}
              />
              <Tooltip
                formatter={(value) => formatMoney(value)}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 600, paddingTop: '6px' }} />
              <Line
                type="monotone"
                dataKey="value"
                name={selectedAssetName}
                stroke="#0f766e"
                strokeWidth={3}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="gold"
                name="Gold (9.5%)"
                stroke="#d97706"
                strokeWidth={2.4}
                strokeDasharray="6 3"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="fd"
                name="FD (6.8%)"
                stroke="#334155"
                strokeWidth={2.4}
                strokeDasharray="2 4"
                dot={false}
              />
            </LineChart>
          ) : (
            <AreaChart data={data} margin={{ top: 14, right: 20, left: 12, bottom: 10 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#475569" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#475569" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />
              <XAxis
                dataKey="label"
                interval={0}
                padding={{ left: 22, right: 18 }}
                tick={tickStyle}
                axisLine={{ stroke: '#64748b' }}
                tickLine={{ stroke: '#64748b' }}
              />
              <YAxis
                width={66}
                tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                tick={tickStyle}
                axisLine={{ stroke: '#64748b' }}
                tickLine={{ stroke: '#64748b' }}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatMoney(value),
                  name === 'value' ? 'Portfolio Value' : 'Invested',
                ]}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                }}
              />
              <Area
                type="monotone"
                dataKey="invested"
                stroke="#475569"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#colorInvested)"
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0f766e"
                strokeWidth={2.8}
                fillOpacity={1}
                fill="url(#colorValue)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}