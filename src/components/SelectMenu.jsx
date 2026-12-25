import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export default function SelectMenu({
  value,
  onChange,
  options,
  ariaLabel = 'Select option',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selected = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div ref={rootRef} className={`relative min-w-[155px] ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-300 dark:border-slate-600 focus:border-teal-700 dark:focus:border-teal-400 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 text-sm font-medium leading-normal shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-600/30"
      >
        <span className="truncate">{selected?.label ?? ''}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-700 dark:text-slate-200 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 w-full min-w-[220px] max-h-64 overflow-y-auto z-50 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-1"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 text-sm leading-snug transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-teal-50 text-teal-900 dark:bg-teal-950/70 dark:text-teal-200 font-semibold'
                    : 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-normal'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <span className="text-xs font-bold text-teal-700 dark:text-teal-400">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}