// Shows each chosen path's content for one tab, in labelled sections side by
// side (never blended). A path with nothing for the tab says so politely.
// Pack text is plain text only and is never voiced by text-to-speech.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import React from 'react';
import { useTradition } from '../contexts/TraditionContext';
import type { PackArea, PackCard, PackContext, TraditionPack } from '../traditions';

const CardView: React.FC<{ card: PackCard }> = ({ card }) => (
  <div className="p-3 rounded-xl bg-[#161B26] border border-[#2E3B57] space-y-1.5" data-card={card.id}>
    <h4 className="text-[11px] sm:text-xs font-black font-mono text-white tracking-wide">{card.heading}</h4>
    {card.lines?.map((l, i) => (
      <p key={i} className="text-[11px] text-gray-300 leading-relaxed font-sans">{l}</p>
    ))}
    {card.steps && (
      <ol className="list-decimal pl-5 space-y-1 text-[11px] text-gray-300 font-sans leading-relaxed">
        {card.steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    )}
    {card.quotes?.map((q, i) => (
      <blockquote key={i} className="border-l-2 border-[#ffd700]/60 pl-2.5 text-[11px] text-[#f3e6a8] font-serif leading-relaxed">
        <span className="whitespace-pre-line">{q.text.replace(/ \/ /g, '\n')}</span>
        <footer className="text-[10px] text-gray-500 font-sans mt-0.5">{q.cite}</footer>
      </blockquote>
    ))}
  </div>
);

const Sources: React.FC<{ pack: TraditionPack }> = ({ pack }) => (
  <details className="text-[10px] text-gray-500 font-sans">
    <summary className="cursor-pointer hover:text-gray-300">Sources and credits</summary>
    <ul className="mt-1 space-y-1">
      {pack.sources.map((s) => (
        <li key={s.id}>
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-cyan-300">{s.title}</a>
          {` · ${s.author}${s.translator ? `, tr./ed. ${s.translator}` : ''} · ${s.year} · ${s.licence}. ${s.usedFor}.`}
        </li>
      ))}
    </ul>
    {pack.creditsLine && <p className="mt-1">{pack.creditsLine}</p>}
  </details>
);

interface PathSectionsProps {
  area: PackArea;
  ctx: PackContext;
  title: string;
}

export const PathSections: React.FC<PathSectionsProps> = ({ area, ctx, title }) => {
  const { choice, packs } = useTradition();
  if (!choice) return null;

  return (
    <div className="w-full text-left space-y-2" data-testid={`paths-${area}`}>
      <h3 className="text-[11px] sm:text-xs font-black font-mono text-cyan-300 uppercase tracking-widest text-center">{title}</h3>
      {packs.length === 0 ? (
        <p className="text-[11px] text-gray-400 font-sans text-center" data-testid="paths-secular">
          Secular mode: just the tools. Add a path any time with the PATHS button at the top.
        </p>
      ) : (
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', alignItems: 'start' }}>
          {packs.map((pack) => {
            const build = pack.areas[area];
            const cards = build ? build(ctx) : [];
            return (
              <section
                key={pack.id}
                data-path={pack.id}
                aria-label={pack.name}
                className="p-3 rounded-2xl bg-[#1E2638] border border-cyan-500/30 space-y-2 min-w-0"
              >
                <h3 className="text-[10px] sm:text-[11px] font-black font-mono text-[#ffd700] uppercase tracking-widest">{pack.name}</h3>
                {cards.length > 0 ? (
                  cards.map((c) => <CardView key={c.id} card={c} />)
                ) : (
                  <p className="text-[11px] text-gray-400 font-sans italic">
                    {pack.absent[area] ?? `${pack.name} has nothing for this tab yet.`}
                  </p>
                )}
                <Sources pack={pack} />
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
