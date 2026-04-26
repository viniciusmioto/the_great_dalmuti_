import { useState, useCallback } from 'react';
import { ACTIONS } from '../../game/reducer.js';
import { Users, Crown, Scroll, Settings } from 'lucide-react';

/**
 * SetupScreen — Player count selection + name entry + scoring options.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function SetupScreen({ dispatch }) {
  const [playerCount, setPlayerCount] = useState(4);
  const [playerNames, setPlayerNames] = useState(Array(8).fill(''));
  const [scoringEnabled, setScoringEnabled] = useState(false);
  const [targetScore, setTargetScore] = useState(40);
  const [roundLimit, setRoundLimit] = useState(10);
  const [showSettings, setShowSettings] = useState(false);

  const handleNameChange = useCallback((index, value) => {
    setPlayerNames(prev => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }, []);

  const allNamesValid = playerNames.slice(0, playerCount).every(n => n.trim().length > 0);

  const handleStart = useCallback(() => {
    if (!allNamesValid) return;

    const names = playerNames.slice(0, playerCount).map(n => n.trim());

    dispatch({
      type: ACTIONS.SET_PLAYERS,
      payload: {
        playerNames: names,
        scoringEnabled,
        targetScore: parseInt(targetScore) || 40,
        roundLimit: parseInt(roundLimit) || 10,
      },
    });
    dispatch({ type: ACTIONS.START_GAME });
  }, [allNamesValid, playerNames, playerCount, scoringEnabled, targetScore, roundLimit, dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg animate-fade-in">
        {/* Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Crown className="w-10 h-10 text-ink" strokeWidth={1.5} />
            <h1 className="font-medieval text-5xl md:text-6xl text-ink tracking-wide">
              The Great Dalmuti
            </h1>
            <Crown className="w-10 h-10 text-ink" strokeWidth={1.5} />
          </div>
          <p className="text-ink/70 text-lg font-body italic">
            A game of medieval social hierarchy
          </p>
        </div>

        {/* Main card */}
        <div className="bg-parchment-texture border-woodcut shadow-2xl p-6 md:p-8 rounded-sm">
          {/* Player count */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-ink text-sm font-bold tracking-wider mb-3">
              <Users className="w-4 h-4" />
              Number of Players
            </label>
            <div className="flex gap-2">
              {[4, 5, 6, 7, 8].map(n => (
                <button
                  key={n}
                  onClick={() => setPlayerCount(n)}
                  className={`
                    flex-1 py-2.5 rounded-sm font-bold text-lg font-body transition-all duration-200
                    ${playerCount === n
                      ? 'bg-ink text-white shadow-md border border-ink scale-105'
                      : 'bg-transparent text-ink/70 hover:bg-ink/10 hover:text-ink border border-ink/40'
                    }
                  `}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Player names */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-ink text-sm font-bold tracking-wider mb-3">
              <Scroll className="w-4 h-4" />
              Player Names
            </label>
            <div className="space-y-2">
              {Array.from({ length: playerCount }).map((_, i) => (
                <input
                  key={i}
                  type="text"
                  placeholder={`Player ${i + 1}`}
                  value={playerNames[i]}
                  onChange={(e) => handleNameChange(i, e.target.value)}
                  maxLength={20}
                  className="
                    w-full px-4 py-2.5 rounded-sm font-body text-lg
                    bg-transparent border border-ink/40
                    text-ink placeholder-ink/30
                    focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink focus:bg-white/30
                    transition-all duration-200
                  "
                />
              ))}
            </div>
          </div>

          {/* Scoring toggle */}
          <div className="mb-6">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-2 text-ink/60 text-sm font-body hover:text-ink transition-colors uppercase tracking-widest"
            >
              <Settings className="w-3.5 h-3.5" />
              {showSettings ? 'Hide' : 'Show'} Scoring Options
            </button>

            {showSettings && (
              <div className="mt-3 p-4 bg-ink/5 border border-ink/20 rounded-sm space-y-3 animate-slide-up">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scoringEnabled}
                    onChange={(e) => setScoringEnabled(e.target.checked)}
                    className="w-4 h-4 rounded accent-ink border-ink/50"
                  />
                  <span className="text-sm font-body font-semibold text-ink">Enable scoring</span>
                </label>

                {scoringEnabled && (
                  <div className="grid grid-cols-2 gap-3 animate-fade-in mt-2">
                    <div>
                      <label className="text-xs text-ink/70 mb-1 block uppercase tracking-wider font-bold">Target Score</label>
                      <input
                        type="number"
                        value={targetScore}
                        onChange={(e) => setTargetScore(e.target.value)}
                        min={10}
                        max={200}
                        className="w-full px-3 py-1.5 rounded-sm bg-transparent border border-ink/40 text-ink font-body focus:outline-none focus:border-ink"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-ink/70 mb-1 block uppercase tracking-wider font-bold">Round Limit</label>
                      <input
                        type="number"
                        value={roundLimit}
                        onChange={(e) => setRoundLimit(e.target.value)}
                        min={1}
                        max={50}
                        className="w-full px-3 py-1.5 rounded-sm bg-transparent border border-ink/40 text-ink font-body focus:outline-none focus:border-ink"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="w-full h-px bg-ink/20 my-6" />

          {/* Start button */}
          <button
            onClick={handleStart}
            disabled={!allNamesValid}
            className={`
              w-full py-3.5 rounded-sm font-medieval text-2xl tracking-widest
              transition-all duration-300 border-2
              ${allNamesValid
                ? 'bg-vermilion text-white border-vermilion shadow-md hover:bg-vermilion/90 hover:shadow-lg active:scale-[0.98]'
                : 'bg-transparent border-ink/30 text-ink/50 cursor-not-allowed'
              }
            `}
          >
            Begin the Game
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-ink/40 text-xs mt-6 font-body tracking-widest">
          Pass-and-play • All players share this device
        </p>
      </div>
    </div>
  );
}
