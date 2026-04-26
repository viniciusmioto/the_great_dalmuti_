import { useCallback, useMemo } from 'react';
import { ACTIONS } from '../../game/reducer.js';
import { getRankTitle, getRankKey } from '../../game/deck.js';
import RankBadge from '../ui/RankBadge.jsx';
import { ArrowUp, ArrowDown, Minus, Trophy } from 'lucide-react';

/**
 * RoundEndScreen — Displays finish order, rank changes, and score updates.
 * White background with ink text for high contrast.
 */
export default function RoundEndScreen({ state, dispatch }) {
  const { players, finishOrder, roundNumber, scoringEnabled } = state;

  const rankResults = useMemo(() => {
    return finishOrder.map((playerId, position) => {
      const player = players.find(p => p.id === playerId);
      const newRankTitle = getRankTitle(position, players.length);
      const newRankKey = getRankKey(position, players.length);

      // Determine rank change direction
      const oldPosition = player?.rankPosition ?? position;
      let change = 'same';
      if (position < oldPosition) change = 'up';
      else if (position > oldPosition) change = 'down';

      return {
        ...player,
        newPosition: position,
        newRankTitle,
        newRankKey,
        change,
      };
    });
  }, [finishOrder, players]);

  const handleEndRound = useCallback(() => {
    dispatch({ type: ACTIONS.END_ROUND });
    dispatch({ type: ACTIONS.START_NEW_ROUND });
  }, [dispatch]);

  const handleEndGame = useCallback(() => {
    dispatch({ type: ACTIONS.END_ROUND });
    dispatch({ type: ACTIONS.END_GAME });
  }, [dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <h2 className="font-medieval text-4xl md:text-5xl text-ink mb-2 tracking-wide">
            Round {roundNumber} Complete
          </h2>
          <p className="text-ink/70 text-lg font-body italic">
            The social order shifts once more...
          </p>
        </div>

        <div className="bg-parchment-texture border-woodcut shadow-2xl p-6 md:p-8 rounded-sm">
          {/* Finish order / new ranks */}
          <div className="space-y-3 mb-6">
            {rankResults.map((result, idx) => (
              <div
                key={result.id}
                className={`
                  flex items-center gap-3 p-3 rounded-sm border
                  transition-all duration-500 animate-slide-up
                  ${idx === 0 ? 'bg-ochre/10 border-ochre' : 'bg-ink/5 border-ink/20'}
                `}
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                {/* Position number */}
                <span className={`
                  w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold font-body
                  ${idx === 0 ? 'bg-ink text-white' : 'bg-ink/10 text-ink'}
                `}>
                  {idx + 1}
                </span>

                {/* Player name */}
                <span className="text-ink font-bold font-body flex-1 truncate">
                  {result.name}
                </span>

                {/* Score */}
                {scoringEnabled && (
                  <span className="text-ink/70 text-xs font-body font-bold">
                    {result.score} pts
                  </span>
                )}

                {/* Rank change arrow */}
                <span className="w-5 flex justify-center">
                  {result.change === 'up' && <ArrowUp className="w-4 h-4 text-verdigris" />}
                  {result.change === 'down' && <ArrowDown className="w-4 h-4 text-vermilion" />}
                  {result.change === 'same' && <Minus className="w-3 h-3 text-ink/30" />}
                </span>

                {/* New rank badge */}
                <RankBadge rankKey={result.newRankKey} rankTitle={result.newRankTitle} size="small" />
              </div>
            ))}
          </div>

          <div className="w-full h-px bg-ink/20 my-4" />

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleEndRound}
              className="
                w-full py-3.5 rounded-sm font-medieval text-2xl tracking-widest
                bg-vermilion text-white border-woodcut shadow-md
                hover:bg-vermilion/90 hover:shadow-lg active:scale-[0.98]
                transition-all duration-200
              "
            >
              Next Round
            </button>
            <button
              onClick={handleEndGame}
              className="
                w-full py-2.5 rounded-sm text-sm font-bold font-body uppercase tracking-widest
                bg-transparent text-ink/60 border border-ink/30
                hover:bg-ink/5 hover:text-ink
                transition-all duration-200
              "
            >
              End Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
