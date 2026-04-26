import RankBadge from '../ui/RankBadge.jsx';
import { XCircle, CheckCircle, Layers } from 'lucide-react';

/**
 * PlayerPanel — Compact display for non-active players.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function PlayerPanel({ player, isCurrentTurn, totalPlayers }) {
  return (
    <div className={`
      flex items-center gap-3 p-2.5 rounded-sm border
      transition-all duration-200
      ${player.goneOut
        ? 'bg-transparent border-ink/10 opacity-50 grayscale'
        : isCurrentTurn
          ? 'bg-parchment-texture border-woodcut shadow-md scale-105'
          : 'bg-ink/5 border-ink/20'
      }
    `}>
      {/* Card count (face-down stack visual) */}
      <div className="relative w-8 h-8 shrink-0">
        {player.goneOut ? (
          <CheckCircle className="w-8 h-8 text-ink/40" strokeWidth={1.5} />
        ) : (
          <>
            <div className="absolute inset-0 rounded-sm overflow-hidden border border-ink/30 scale-90">
              <img src="/deck/back.svg" alt="Card back" className="w-full h-full object-cover" draggable={false} />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-bold text-white bg-ink rounded-full w-5 h-5 flex items-center justify-center font-body shadow-sm">
                {player.hand.length}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Player info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={`
            text-sm font-bold font-body truncate
            ${player.goneOut ? 'text-ink/60 line-through' : 'text-ink'}
          `}>
            {player.name}
          </span>
          {isCurrentTurn && !player.goneOut && (
            <span className="w-2 h-2 rounded-full bg-vermilion animate-pulse shrink-0 border border-woodcut" />
          )}
        </div>
        <RankBadge rankKey={player.rankKey} rankTitle={player.rank} size="small" />
      </div>

      {/* Status */}
      {player.passedThisTrick && !player.goneOut && (
        <span className="text-xs text-ink/50 shrink-0 font-body italic">passed</span>
      )}
    </div>
  );
}
