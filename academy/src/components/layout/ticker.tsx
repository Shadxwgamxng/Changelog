const ITEMS = ["G-Jugend", "F-Jugend", "E-Jugend", "D-Jugend", "C-Jugend", "B-Jugend", "A-Jugend", "Gemeinsam besser"];

export function Ticker() {
  return (
    <div className="overflow-hidden whitespace-nowrap border-t-4 border-red bg-ink text-white" aria-hidden>
      <div className="ticker-track inline-block py-4 font-display text-xl uppercase tracking-wider">
        {[...ITEMS, ...ITEMS].map((t, i) => <span key={i} className="mx-6">{t} <i className="not-italic text-red">●</i></span>)}
      </div>
    </div>
  );
}
