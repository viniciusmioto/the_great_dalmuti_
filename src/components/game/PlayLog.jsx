import { ScrollText } from 'lucide-react';

/**
 * PlayLog — Last few actions displayed as a medieval scroll feed.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function PlayLog({ log }) {
  const displayLog = log.slice(0, 4);

  return (
    <div className="bg-ink/5 rounded-sm border border-ink/20 p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <ScrollText className="w-4 h-4 text-ink" strokeWidth={1.5} />
        <span className="text-xs text-ink font-bold uppercase tracking-widest font-body">Chronicle</span>
      </div>
      <div className="space-y-1">
        {displayLog.length === 0 ? (
          <p className="text-ink/50 text-xs italic font-body">No actions yet...</p>
        ) : (
          displayLog.map((entry, idx) => (
            <p
              key={idx}
              className={`
                text-xs leading-relaxed transition-opacity duration-300 font-body
                ${idx === 0 ? 'text-ink font-bold' : 'text-ink/60'}
              `}
            >
              {entry}
            </p>
          ))
        )}
      </div>
    </div>
  );
}
