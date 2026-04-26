import { useState, useEffect } from 'react';
import Card from '../ui/Card.jsx';
import { Layers } from 'lucide-react';

/**
 * TrickArea — Center display showing the current lead play.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function TrickArea({ currentLeadPlay, lastPlayedBy }) {
  const [flash, setFlash] = useState(false);

  // Flash green on new play
  useEffect(() => {
    if (currentLeadPlay) {
      setFlash(true);
      const timer = setTimeout(() => setFlash(false), 400);
      return () => clearTimeout(timer);
    }
  }, [currentLeadPlay]);

  if (!currentLeadPlay) {
    return (
      <div className="
        flex flex-col items-center justify-center
        min-h-[160px] p-6
        border-2 border-dashed border-ink/20 rounded-sm
        bg-transparent
      ">
        <Layers className="w-8 h-8 text-ink/30 mb-3" strokeWidth={1.5} />
        <p className="text-ink/60 text-lg font-medieval tracking-widest text-center">
          Lead the trick!
        </p>
        <p className="text-ink/40 text-sm mt-1 font-body italic">
          Play any set of matching cards
        </p>
      </div>
    );
  }

  return (
    <div className={`
      flex flex-col items-center justify-center
      min-h-[160px] p-4 rounded-sm
      transition-all duration-300
      ${flash
        ? 'bg-vermilion/5 border border-vermilion'
        : 'bg-ink/5 border border-ink/20'
      }
    `}>
      {/* Played by label */}
      <p className="text-ink/60 text-xs mb-3 font-body uppercase tracking-wider">
        Played by <span className="text-ink font-bold">{currentLeadPlay.playerName}</span>
      </p>

      {/* Cards */}
      <div className="flex gap-2 justify-center flex-wrap">
        {currentLeadPlay.cards.map(card => (
          <Card
            key={card.id}
            card={card}
            disabled
            size="normal"
          />
        ))}
      </div>

      {/* Play description */}
      <p className="text-ink/60 text-sm font-bold font-body mt-3">
        {currentLeadPlay.count}× Rank {currentLeadPlay.rank}
        {currentLeadPlay.rank === 13 && ' (Jester)'}
      </p>
    </div>
  );
}
