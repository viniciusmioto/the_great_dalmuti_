import { useReducer, useEffect, useCallback } from 'react';
import { gameReducer, initialState, ACTIONS } from './game/reducer.js';

// Screens
import SetupScreen from './components/screens/SetupScreen.jsx';
import SeatingDrawScreen from './components/screens/SeatingDrawScreen.jsx';
import HandoffScreen from './components/screens/HandoffScreen.jsx';
import TaxationScreen from './components/screens/TaxationScreen.jsx';
import RoundEndScreen from './components/screens/RoundEndScreen.jsx';
import GameOverScreen from './components/screens/GameOverScreen.jsx';

// Game UI
import GameBoard from './components/game/GameBoard.jsx';

// Overlays
import RevolutionOverlay from './components/ui/RevolutionOverlay.jsx';

// Revolution check screen component
import RankBadge from './components/ui/RankBadge.jsx';
import { Swords } from 'lucide-react';

/**
 * RevolutionCheckScreen — Shown when a player has both jesters.
 * They can choose to declare a revolution or skip.
 */
function RevolutionCheckScreen({ player, isGreaterRevolution, dispatch }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md text-center">
        <div className="mb-6">
          <Swords className="w-16 h-16 text-vermilion mx-auto mb-4" strokeWidth={1.5} />
          <h2 className="font-medieval text-4xl text-ink mb-2 tracking-wide">
            Revolution Possible!
          </h2>
          <p className="text-ink/70 text-sm font-body mb-3">
            <span className="font-bold text-ink">{player.name}</span> holds both Jesters
          </p>
          <RankBadge rankKey={player.rankKey} rankTitle={player.rank} />
        </div>

        <div className="bg-parchment-texture border-woodcut shadow-2xl p-6 rounded-sm space-y-3">
          {isGreaterRevolution && (
            <div className="bg-vermilion/10 border border-vermilion/30 rounded-sm p-3 mb-2">
              <p className="text-vermilion text-sm font-body font-bold">
                As Greater Peon, this will be a <strong>Greater Revolution</strong> — the entire social order will be reversed!
              </p>
            </div>
          )}

          <button
            onClick={() => dispatch({ type: ACTIONS.DECLARE_REVOLUTION })}
            className="
              w-full py-3.5 rounded-sm font-medieval text-2xl tracking-widest
              bg-vermilion text-white border-woodcut shadow-md
              hover:bg-vermilion/90 hover:shadow-lg active:scale-[0.98]
              transition-all duration-200
              flex items-center justify-center gap-3
            "
          >
            <Swords className="w-5 h-5" strokeWidth={1.5} />
            Declare Revolution!
          </button>

          <button
            onClick={() => dispatch({ type: ACTIONS.SKIP_REVOLUTION })}
            className="
              w-full py-2.5 rounded-sm text-sm font-bold font-body uppercase tracking-widest
              bg-transparent text-ink/60 border border-ink/30
              hover:bg-ink/5 hover:text-ink
              transition-all duration-200
            "
          >
            Keep it secret, proceed to taxation
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * App — Root component with phase-based routing and game state management.
 */
export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Auto-deal when entering dealing phase
  useEffect(() => {
    if (state.phase === 'dealing') {
      const timer = setTimeout(() => {
        dispatch({ type: ACTIONS.DEAL_CARDS });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [state.phase]);

  const handleDismissRevolution = useCallback(() => {
    dispatch({ type: ACTIONS.DISMISS_REVOLUTION });
  }, []);

  const renderPhase = () => {
    switch (state.phase) {
      case 'setup':
        return <SetupScreen dispatch={dispatch} />;

      case 'seating_draw':
        return <SeatingDrawScreen state={state} dispatch={dispatch} />;

      case 'dealing':
        return (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center animate-pulse">
              <div className="w-20 h-28 mx-auto mb-4 rounded-sm border border-ink/40 overflow-hidden animate-card-flip">
                <img src="/deck/back.svg" alt="Card back" className="w-full h-full object-cover" draggable={false} />
              </div>
              <p className="font-body font-bold text-2xl text-ink">Dealing cards...</p>
            </div>
          </div>
        );

      case 'revolution_check':
        if (state.showRevolutionOverlay) {
          return null; // Overlay handles this
        }
        const revolutionPlayer = state.players.find(p => p.id === state.revolutionChecker);
        const isGreater = revolutionPlayer?.rankKey === 'GREATER_PEON';
        return (
          <RevolutionCheckScreen
            player={revolutionPlayer}
            isGreaterRevolution={isGreater}
            dispatch={dispatch}
          />
        );

      case 'taxation':
      case 'taxation_complete':
        return <TaxationScreen state={state} dispatch={dispatch} />;

      case 'playing':
        // Show handoff screen if not acknowledged
        if (!state.handoffAcknowledged) {
          const currentPlayer = state.players[state.currentPlayerIndex];
          return (
            <HandoffScreen
              player={currentPlayer}
              dispatch={dispatch}
              message={`It's your turn${state.currentLeadPlay ? '' : ' — you lead the trick!'}`}
            />
          );
        }
        return <GameBoard state={state} dispatch={dispatch} />;

      case 'round_end':
        return <RoundEndScreen state={state} dispatch={dispatch} />;

      case 'game_over':
        return <GameOverScreen state={state} dispatch={dispatch} />;

      default:
        return <SetupScreen dispatch={dispatch} />;
    }
  };

  return (
    <div className="min-h-screen">
      {renderPhase()}

      {/* Revolution overlay — rendered on top of any phase */}
      {state.showRevolutionOverlay && (
        <RevolutionOverlay
          isGreater={state.greaterRevolution}
          onDismiss={handleDismissRevolution}
        />
      )}
    </div>
  );
}
