import { useState, useCallback } from 'react';
import { ACTIONS } from '../../game/reducer.js';
import Card from '../ui/Card.jsx';
import RankBadge from '../ui/RankBadge.jsx';
import { getRankTitle, getRankKey } from '../../game/deck.js';
import { Dices } from 'lucide-react';

/**
 * SeatingDrawScreen — Each player draws a card to determine initial ranks.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function SeatingDrawScreen({ state, dispatch }) {
  const { players, seatingCards, seatingDrawIndex } = state;
  const [revealed, setRevealed] = useState([]);

  const allDrawn = seatingDrawIndex >= players.length;

  const handleDraw = useCallback(() => {
    dispatch({ type: ACTIONS.DRAW_SEATING_CARD });
    // Reveal animation delay
    setTimeout(() => {
      setRevealed(prev => [...prev, seatingDrawIndex]);
    }, 300);
  }, [dispatch, seatingDrawIndex]);

  const handleConfirm = useCallback(() => {
    dispatch({ type: ACTIONS.CONFIRM_SEATING });
  }, [dispatch]);

  // Build ranked list once all cards are drawn
  const rankedPlayers = allDrawn
    ? [...seatingCards]
        .sort((a, b) => a.card.rank - b.card.rank)
        .map((sc, position) => ({
          ...players.find(p => p.id === sc.playerId),
          card: sc.card,
          position,
          rankTitle: getRankTitle(position, players.length),
          rankKey: getRankKey(position, players.length),
        }))
    : [];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl animate-fade-in">
        <div className="text-center mb-6">
          <h2 className="font-medieval text-4xl md:text-5xl text-ink mb-2 tracking-wide">
            Draw for Rank
          </h2>
          <p className="text-ink/70 text-lg font-body italic">
            Each player draws a card to determine the initial social order
          </p>
        </div>

        <div className="bg-parchment-texture border-woodcut shadow-2xl p-6 md:p-8 rounded-sm">
          {/* Draw results */}
          <div className="space-y-3 mb-6">
            {players.map((player, idx) => {
              const drawn = seatingCards.find(sc => sc.playerId === player.id);
              const isRevealed = revealed.includes(idx);
              const isNext = idx === seatingDrawIndex && !allDrawn;

              return (
                <div
                  key={player.id}
                  className={`
                    flex items-center gap-4 p-3 rounded-sm border
                    transition-all duration-300
                    ${isNext ? 'bg-ink/5 border-ink' : 'bg-transparent border-ink/20'}
                    ${drawn ? 'opacity-100' : 'opacity-70 grayscale-[0.2]'}
                  `}
                >
                  <span className="text-ink font-body font-bold text-lg w-28 truncate">
                    {player.name}
                  </span>

                  {drawn && isRevealed ? (
                    <div className="flex items-center gap-4 animate-slide-up">
                      <Card card={drawn.card} size="small" />
                      <span className="text-ink font-body font-bold text-lg italic">
                        {drawn.card.name}
                      </span>
                    </div>
                  ) : drawn ? (
                    <div className="animate-card-flip">
                      <Card faceDown size="small" />
                    </div>
                  ) : isNext ? (
                     <span className="text-vermilion text-sm font-body uppercase tracking-widest font-bold animate-pulse">Ready to draw...</span>
                  ) : (
                    <span className="text-ink/50 text-sm font-body italic">Waiting...</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action button */}
          {!allDrawn ? (
            <button
              onClick={handleDraw}
              className="
                w-full py-3.5 rounded-sm font-medieval text-2xl tracking-widest
                bg-ink text-white border-woodcut shadow-md
                hover:bg-ink-light hover:shadow-lg active:scale-[0.98]
                transition-all duration-200
                flex items-center justify-center gap-3
              "
            >
              <Dices className="w-6 h-6" strokeWidth={1.5} />
              {players[seatingDrawIndex]?.name}, Draw Your Card
            </button>
          ) : (
            <div className="animate-slide-up">
              {/* Show rank assignments */}
              <div className="mb-6 p-5 bg-ink/5 rounded-sm border border-ink/30">
                <h3 className="font-medieval text-ink text-2xl mb-4 text-center">
                  The Social Order
                </h3>
                <div className="space-y-3">
                  {rankedPlayers.map((rp) => (
                    <div
                      key={rp.id}
                      className="flex items-center justify-between p-2.5 rounded-sm bg-transparent border-b border-ink/10"
                    >
                      <span className="text-ink font-body font-bold text-lg">{rp.name}</span>
                      <RankBadge rankKey={rp.rankKey} rankTitle={rp.rankTitle} />
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleConfirm}
                className="
                  w-full py-3.5 rounded-sm font-medieval text-2xl tracking-widest
                  bg-vermilion text-white border-woodcut shadow-md
                  hover:bg-vermilion/90 hover:shadow-lg active:scale-[0.98]
                  transition-all duration-200
                "
              >
                Begin Round 1
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
