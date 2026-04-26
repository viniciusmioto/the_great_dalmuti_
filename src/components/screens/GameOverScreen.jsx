import { useCallback, useMemo } from 'react';
import { ACTIONS } from '../../game/reducer.js';
import RankBadge from '../ui/RankBadge.jsx';
import { Trophy, Crown, RotateCcw, Medal } from 'lucide-react';

/**
 * GameOverScreen — Final leaderboard with winner celebration.
 * White background with ink text for high contrast.
 */
export default function GameOverScreen({ state, dispatch }) {
  const { players, scoringEnabled, roundNumber } = state;

  const leaderboard = useMemo(() => {
    const sorted = [...players];
    if (scoringEnabled) {
      sorted.sort((a, b) => b.score - a.score);
    } else {
      sorted.sort((a, b) => a.rankPosition - b.rankPosition);
    }
    return sorted;
  }, [players, scoringEnabled]);

  const winner = leaderboard[0];

  const handlePlayAgain = useCallback(() => {
    dispatch({ type: ACTIONS.RESET_GAME });
  }, [dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-lg">
        {/* Winner announcement */}
        <div className="text-center mb-8">
          <Crown className="w-16 h-16 text-ink mx-auto mb-4 animate-float" strokeWidth={1.5} />

          <h1 className="font-medieval text-4xl md:text-6xl text-ink mb-2 tracking-wide">
            All Hail {winner?.name}!
          </h1>
          <p className="text-ink/70 text-lg font-body italic">
            {scoringEnabled
              ? `Victory after ${roundNumber} rounds with ${winner?.score} points`
              : `The game concludes after ${roundNumber} rounds`
            }
          </p>
        </div>

        {/* Leaderboard */}
        <div className="bg-parchment-texture border-woodcut shadow-2xl p-6 md:p-8 rounded-sm">
          <h3 className="font-medieval text-2xl text-ink mb-4 text-center flex items-center justify-center gap-2">
            <Trophy className="w-6 h-6" strokeWidth={1.5} />
            Final Standings
          </h3>

          <div className="space-y-2 mb-8">
            {leaderboard.map((player, idx) => (
              <div
                key={player.id}
                className={`
                  flex items-center gap-3 p-3 rounded-sm border
                  transition-all duration-300 animate-slide-up
                  ${idx === 0
                    ? 'bg-ochre/10 border-ochre'
                    : idx === 1
                    ? 'bg-ink/5 border-ink/30'
                    : idx === 2
                    ? 'bg-ochre/5 border-ochre/30'
                    : 'bg-transparent border-ink/10'
                  }
                `}
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                {/* Position medal */}
                <span className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 font-body
                  ${idx === 0 ? 'bg-ink text-white' :
                    idx === 1 ? 'bg-ink/60 text-white' :
                    idx === 2 ? 'bg-ochre text-white' :
                    'bg-ink/10 text-ink/60'}
                `}>
                  {idx === 0 ? <Medal className="w-4 h-4" /> : idx + 1}
                </span>

                {/* Player name */}
                <span className={`
                  font-bold font-body flex-1 truncate text-lg
                  ${idx === 0 ? 'text-ink' : 'text-ink'}
                `}>
                  {player.name}
                </span>

                {/* Score */}
                {scoringEnabled && (
                  <span className={`
                    font-body text-sm font-bold
                    ${idx === 0 ? 'text-vermilion' : 'text-ink/60'}
                  `}>
                    {player.score} pts
                  </span>
                )}

                {/* Rank badge */}
                <RankBadge rankKey={player.rankKey} rankTitle={player.rank} size="small" />
              </div>
            ))}
          </div>

          <div className="w-full h-px bg-ink/20 my-4" />

          {/* Play again */}
          <button
            onClick={handlePlayAgain}
            className="
              w-full py-3.5 rounded-sm font-medieval text-2xl tracking-widest
              bg-vermilion text-white border-woodcut shadow-md
              hover:bg-vermilion/90 hover:shadow-lg active:scale-[0.98]
              transition-all duration-200
              flex items-center justify-center gap-3
            "
          >
            <RotateCcw className="w-5 h-5" strokeWidth={1.5} />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
