import { useState, useCallback, useMemo } from 'react';
import { ACTIONS } from '../../game/reducer.js';
import { isValidPlay } from '../../game/engine.js';
import PlayerHand from './PlayerHand.jsx';
import TrickArea from './TrickArea.jsx';
import PlayerPanel from './PlayerPanel.jsx';
import PlayLog from './PlayLog.jsx';
import RankBadge from '../ui/RankBadge.jsx';
import { Play, SkipForward, AlertCircle, Trophy } from 'lucide-react';

/**
 * GameBoard — Main gameplay layout.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function GameBoard({ state, dispatch }) {
  const {
    players,
    currentPlayerIndex,
    currentLeadPlay,
    selectedCards,
    playLog,
    roundNumber,
    scoringEnabled,
    showScoreboard,
    lastPlayedBy,
  } = state;

  const [playError, setPlayError] = useState('');
  const [shaking, setShaking] = useState(false);

  const currentPlayer = players[currentPlayerIndex];
  const otherPlayers = players.filter((_, i) => i !== currentPlayerIndex);

  // Split other players into left and right columns
  const leftPlayers = otherPlayers.slice(0, Math.ceil(otherPlayers.length / 2));
  const rightPlayers = otherPlayers.slice(Math.ceil(otherPlayers.length / 2));

  // Validate current selection
  const selectedCardObjects = useMemo(() => {
    return currentPlayer.hand.filter(c => selectedCards.includes(c.id));
  }, [currentPlayer.hand, selectedCards]);

  const validation = useMemo(() => {
    if (selectedCards.length === 0) return { valid: false, reason: '' };
    return isValidPlay(selectedCardObjects, currentLeadPlay);
  }, [selectedCardObjects, currentLeadPlay, selectedCards.length]);

  const handleSelectCard = useCallback((cardId) => {
    setPlayError('');
    dispatch({ type: ACTIONS.SELECT_CARD, payload: { cardId } });
  }, [dispatch]);

  const handlePlay = useCallback(() => {
    if (!validation.valid) {
      setPlayError(validation.reason);
      setShaking(true);
      setTimeout(() => setShaking(false), 400);
      return;
    }
    setPlayError('');
    dispatch({ type: ACTIONS.PLAY_CARDS });
  }, [validation, dispatch]);

  const handlePass = useCallback(() => {
    // Can't pass if you're leading (no current play on the table)
    if (!currentLeadPlay) {
      setPlayError('You must lead — play any set of matching cards');
      setShaking(true);
      setTimeout(() => setShaking(false), 400);
      return;
    }
    setPlayError('');
    dispatch({ type: ACTIONS.PASS_TURN });
  }, [currentLeadPlay, dispatch]);

  const handleToggleScoreboard = useCallback(() => {
    dispatch({ type: ACTIONS.TOGGLE_SCOREBOARD });
  }, [dispatch]);

  return (
    <div className="min-h-screen flex flex-col p-2 md:p-4 animate-fade-in">
      {/* Top bar: Round info + current player */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-ink text-sm font-medieval tracking-widest">Round {roundNumber}</span>
          {scoringEnabled && (
            <button
              onClick={handleToggleScoreboard}
              className="text-ink/60 hover:text-ink transition-colors"
            >
              <Trophy className="w-5 h-5" strokeWidth={1.5} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-ink font-body font-bold text-lg">{currentPlayer.name}</span>
          <RankBadge rankKey={currentPlayer.rankKey} rankTitle={currentPlayer.rank} size="small" />
        </div>
      </div>

      {/* Scoreboard overlay */}
      {showScoreboard && (
        <div className="mb-2 p-3 bg-parchment-dark border-woodcut shadow-md animate-slide-up rounded-sm">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-ink" strokeWidth={2} />
            <span className="text-ink text-sm font-bold uppercase tracking-wider font-body">Scoreboard</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[...players].sort((a, b) => b.score - a.score).map(p => (
              <div key={p.id} className="flex items-center justify-between bg-ink/5 border border-ink/20 rounded-sm px-2.5 py-1.5">
                <span className="text-ink font-body font-bold text-sm truncate">{p.name}</span>
                <span className="text-vermilion text-sm font-bold">{p.score}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Play log */}
      <div className="mb-2">
        <PlayLog log={playLog} />
      </div>

      {/* Main area: Players + Trick */}
      <div className="flex-1 grid grid-cols-[1fr_2fr_1fr] gap-2 mb-2 min-h-0">
        {/* Left players */}
        <div className="flex flex-col gap-2 justify-center">
          {leftPlayers.map(player => (
            <PlayerPanel
              key={player.id}
              player={player}
              isCurrentTurn={false}
              totalPlayers={players.length}
            />
          ))}
        </div>

        {/* Trick area */}
        <div className="flex items-center justify-center">
          <div className="w-full">
            <TrickArea currentLeadPlay={currentLeadPlay} lastPlayedBy={lastPlayedBy} />
          </div>
        </div>

        {/* Right players */}
        <div className="flex flex-col gap-2 justify-center">
          {rightPlayers.map(player => (
            <PlayerPanel
              key={player.id}
              player={player}
              isCurrentTurn={false}
              totalPlayers={players.length}
            />
          ))}
        </div>
      </div>

      {/* Current player's hand */}
      <div className="bg-parchment-dark rounded-sm border-woodcut shadow-inner p-3 mb-2">
        <PlayerHand
          hand={currentPlayer.hand}
          selectedCards={selectedCards}
          onSelectCard={handleSelectCard}
          disabled={false}
        />
      </div>

      {/* Error message */}
      {playError && (
        <div className={`
          flex items-center gap-2 p-2 mb-2
          bg-vermilion/10 border border-vermilion/30 rounded-sm
          ${shaking ? 'animate-shake' : ''}
        `}>
          <AlertCircle className="w-4 h-4 text-vermilion shrink-0" />
          <p className="text-vermilion font-bold font-body text-sm">{playError}</p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={handlePlay}
          disabled={selectedCards.length === 0}
          className={`
            flex-1 py-3.5 rounded-sm font-medieval text-2xl tracking-widest border-2
            transition-all duration-200 flex items-center justify-center gap-2
            ${selectedCards.length > 0
              ? 'bg-ink text-white border-ink shadow-md hover:bg-ink-light active:scale-[0.98]'
              : 'bg-transparent border-ink/30 text-ink/50 cursor-not-allowed'
            }
          `}
        >
          <Play className="w-5 h-5" strokeWidth={1.5} />
          Play Selected
        </button>

        <button
          onClick={handlePass}
          className={`
            px-8 py-3.5 rounded-sm font-medieval text-2xl tracking-widest border-2
            transition-all duration-200 flex items-center justify-center gap-2
            ${currentLeadPlay
              ? 'bg-transparent border-ink text-ink hover:bg-ink/10 active:scale-[0.98]'
              : 'bg-transparent border-ink/30 text-ink/50 cursor-not-allowed'
            }
          `}
        >
          <SkipForward className="w-5 h-5" strokeWidth={1.5} />
          Pass
        </button>
      </div>
    </div>
  );
}
