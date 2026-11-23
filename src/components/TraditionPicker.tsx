// "Choose your paths": first-run picker, also opened from the header's PATHS
// (settings) button. Equal cards in alphabetical order, multi-select, nothing
// preselected, plus "Secular / just the tools". The choice is saved
// (localStorage, try/catch) by TraditionContext.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import React, { useEffect, useState } from 'react';
import { Check, Compass, X } from 'lucide-react';
import { useTradition } from '../contexts/TraditionContext';
import { TRADITION_PACKS, type TraditionId } from '../traditions';

const KIND_LABEL = { esoteric: 'Esoteric tradition', religion: 'Religious tradition', philosophy: 'Philosophy' } as const;
const SECULAR = 'secular' as const;
type Pick = TraditionId | typeof SECULAR;

export const TraditionPicker: React.FC<{ blocked?: boolean }> = ({ blocked = false }) => {
  const { choice, setChoice, pickerOpen, closePicker } = useTradition();
  const [picked, setPicked] = useState<Set<Pick>>(new Set());

  // Each time the picker opens, start from the saved choice (nothing on first run).
  useEffect(() => {
    if (!pickerOpen) return;
    if (!choice) setPicked(new Set());
    else if (choice.paths.length === 0) setPicked(new Set([SECULAR]));
    else setPicked(new Set(choice.paths));
  }, [pickerOpen, choice]);

  if (!pickerOpen || blocked) return null;
  const firstRun = choice === null;

  const toggle = (id: Pick) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (id === SECULAR) return next.has(SECULAR) ? new Set() : new Set([SECULAR]);
      next.delete(SECULAR);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const save = () => {
    if (picked.size === 0) return;
    setChoice({ paths: [...picked].filter((p): p is TraditionId => p !== SECULAR) });
  };

  const cardClass = (on: boolean) =>
    `relative text-left p-4 rounded-2xl border transition-all h-full flex flex-col gap-2 ${
      on ? 'bg-[#122238] border-[#00e5ff] shadow-[0_0_14px_rgba(0,229,255,0.25)]' : 'bg-[#161B26] border-[#2E3B57] hover:border-cyan-500/50'
    }`;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start sm:items-center justify-center p-3 sm:p-4 bg-[#131824]/95 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paths-title"
      data-testid="path-picker"
    >
      <div className="w-full max-w-3xl bg-[#1E2638] border border-cyan-500/30 rounded-2xl p-4 sm:p-6 my-auto font-mono text-gray-200 shadow-[0_4px_50px_rgba(0,229,255,0.15)]">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400 shrink-0" />
            <h2 id="paths-title" className="text-base sm:text-lg font-black text-white uppercase tracking-widest">
              Choose your paths
            </h2>
          </div>
          {!firstRun && (
            <button onClick={closePicker} className="p-1 rounded-lg text-gray-400 hover:text-white" aria-label="Close without changes">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-[11px] sm:text-xs text-gray-400 leading-relaxed mb-4 font-sans">
          Pick any traditions you'd like to see, or none. They are shown side by side, each in its own words, and none is ranked
          above another. You can change this any time with the PATHS button at the top.
        </p>

        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2" role="group" aria-label="Traditions">
          {TRADITION_PACKS.map((pack) => {
            const on = picked.has(pack.id);
            return (
              <button
                key={pack.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                data-path={pack.id}
                onClick={() => toggle(pack.id)}
                className={cardClass(on)}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-black text-white">{pack.name}</span>
                  <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${on ? 'bg-[#00e5ff] border-[#00e5ff]' : 'border-gray-500'}`}>
                    {on && <Check className="w-3.5 h-3.5 text-black" />}
                  </span>
                </span>
                <span className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">{KIND_LABEL[pack.kind]}</span>
                <span className="text-[11px] text-gray-300 leading-relaxed font-sans">{pack.about}</span>
                {pack.contentNote && <span className="text-[10px] text-amber-300 font-sans">{pack.contentNote}</span>}
                <span className="text-[10px] text-gray-500 font-sans mt-auto">
                  Sources: {pack.sources.map((s) => `${s.title} (${s.year})`).join('; ')}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          role="checkbox"
          aria-checked={picked.has(SECULAR)}
          data-path={SECULAR}
          onClick={() => toggle(SECULAR)}
          className={`${cardClass(picked.has(SECULAR))} mt-3 w-full`}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-black text-white">Secular / just the tools</span>
            <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${picked.has(SECULAR) ? 'bg-[#00e5ff] border-[#00e5ff]' : 'border-gray-500'}`}>
              {picked.has(SECULAR) && <Check className="w-3.5 h-3.5 text-black" />}
            </span>
          </span>
          <span className="text-[11px] text-gray-300 leading-relaxed font-sans">
            The planet positions, natal chart, breath pacer and journal, with no tradition's content.
          </span>
        </button>

        <div className="mt-4 flex items-center justify-end gap-2">
          {!firstRun && (
            <button onClick={closePicker} className="px-4 py-2 rounded-xl bg-[#161B26] border border-[#2E3B57] text-gray-400 hover:text-white text-xs font-bold">
              CANCEL
            </button>
          )}
          <button
            id="paths-save-btn"
            onClick={save}
            disabled={picked.size === 0}
            className="px-5 py-2 rounded-xl bg-[#00e5ff] hover:bg-cyan-400 disabled:bg-gray-600 disabled:text-gray-300 disabled:cursor-not-allowed text-black font-black text-xs uppercase tracking-wider"
          >
            {picked.size === 0 ? 'Choose at least one option' : 'Save my paths'}
          </button>
        </div>
      </div>
    </div>
  );
};
