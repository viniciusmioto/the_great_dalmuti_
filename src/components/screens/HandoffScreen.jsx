import { ACTIONS } from '../../game/reducer.js';
import RankBadge from '../ui/RankBadge.jsx';
import { Eye } from 'lucide-react';

/**
 * HandoffScreen — Full-screen privacy overlay between turns.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function HandoffScreen({ player, dispatch, message }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
      <div className="text-center max-w-md">
        {/* Card back icon */}
        <div className="mb-8">
          <div className="
            w-28 h-40 mx-auto rounded-sm border border-ink/40 shadow-2xl
            overflow-hidden animate-float
          ">
            <img src="/deck/back.svg" alt="Card back" className="w-full h-full object-cover" draggable={false} />
          </div>
        </div>

        {/* Player name + rank */}
        <h2 className="font-medieval text-4xl md:text-5xl text-ink mb-3 tracking-wide">
          {player.name}
        </h2>

        {player.rank && (
          <div className="mb-4 flex justify-center">
            <RankBadge rankKey={player.rankKey} rankTitle={player.rank} />
          </div>
        )}

        {message && (
          <p className="text-ink/70 text-lg mb-6 max-w-xs mx-auto font-body italic">
            {message}
          </p>
        )}

        <p className="text-ink/50 text-sm mb-6 font-body tracking-widest">
          Pass the device to this player before continuing
        </p>

        {/* Reveal button */}
        <button
          onClick={() => dispatch({ type: ACTIONS.ACKNOWLEDGE_HANDOFF })}
          className="
            px-8 py-4 rounded-sm font-medieval text-2xl tracking-widest
            bg-vermilion text-white border-woodcut shadow-xl
            hover:bg-vermilion/90 hover:shadow-2xl active:scale-[0.98]
            transition-all duration-200
            flex items-center justify-center gap-3 mx-auto
          "
        >
          <Eye className="w-6 h-6" strokeWidth={1.5} />
          Tap to Reveal Hand
        </button>
      </div>
    </div>
  );
}
