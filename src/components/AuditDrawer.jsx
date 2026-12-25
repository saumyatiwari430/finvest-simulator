import React from 'react';

export function exportAuditableCsv({ snapshot, rows, provenanceMeta }) {
  const metaLines = [
    `# provenance=${provenanceMeta.provenance}`,
    `# as_of=${provenanceMeta.asOf}`,
    `# note="${provenanceMeta.note}"`,
    `# assumptions=${JSON.stringify(snapshot.assumptions).replace(/"/g, "'")}`,
    'year,invested,value,profit',
    ...rows.map((r) => `${r.year},${r.invested},${r.value},${r.profit}`),
  ];

  const blob = new Blob([metaLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finvest-audit-${snapshot.version}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AuditDrawer({ snapshots, onLockSnapshot, onExportCsv }) {
  const latest = snapshots[0];
  const prev = snapshots[1];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#9ED3DC]/50 dark:border-slate-800 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Versioned Assumptions &amp; Audit Trail
          </h3>
          <p className="text-xs text-slate-500">
            Lock snapshots to compare scenario diffs &amp; export metadata CSV
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onLockSnapshot}
            className="px-3 py-1.5 rounded-xl bg-[#CA6180] text-white text-xs font-bold"
          >
            Lock v{snapshots.length + 1}
          </button>
          {latest && (
            <button
              type="button"
              onClick={() => onExportCsv(latest)}
              className="px-3 py-1.5 rounded-xl bg-[#9ED3DC]/35 text-slate-900 dark:text-white text-xs font-bold"
            >
              Audit CSV
            </button>
          )}
        </div>
      </div>

      {latest && prev && (
        <div className="text-xs rounded-xl bg-[#F7FFE0]/70 dark:bg-slate-800 p-3 border border-[#9ED3DC]/40">
          <strong>Diff ({latest.version} vs {prev.version}):</strong>{' '}
          Terminal Value Δ{' '}
          <span className="font-bold text-[#CA6180]">
            ₹{(latest.terminalValue - prev.terminalValue).toLocaleString('en-IN')}
          </span>{' '}
          | XIRR Δ{' '}
          <span className="font-bold">
            {((latest.xirrPct ?? 0) - (prev.xirrPct ?? 0)).toFixed(2)}%
          </span>
        </div>
      )}

      <div className="space-y-2 max-h-44 overflow-y-auto text-xs">
        {snapshots.map((s) => (
          <div
            key={s.version}
            className="flex items-center justify-between rounded-lg border border-slate-100 dark:border-slate-800 px-3 py-2"
          >
            <div>
              <span className="font-bold">{s.version}</span> • {s.assumptions.assetClass} •{' '}
              {s.assumptions.years}Y • Crash Y{s.assumptions.crashYear || 0}
            </div>
            <div className="font-semibold tabular-nums">
              ₹{s.terminalValue.toLocaleString('en-IN')} (XIRR {s.xirrPct ?? 'N/A'}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}