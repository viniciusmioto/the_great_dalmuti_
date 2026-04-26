import { useState, useCallback, useMemo } from 'react';
import { ACTIONS } from '../../game/reducer.js';
import { validateTaxCards } from '../../game/engine.js';
import Card from '../ui/Card.jsx';
import RankBadge from '../ui/RankBadge.jsx';
import HandoffScreen from './HandoffScreen.jsx';
import { ArrowRight, Check, AlertCircle } from 'lucide-react';

/**
 * TaxationScreen — Step-by-step guided card exchange UI.
 * Redesigned for the 15th-century woodcut aesthetic.
 */
export default function TaxationScreen({ state, dispatch }) {
  const { players, taxationSteps, taxationStep, selectedCards, handoffAcknowledged } = state;
  const [error, setError] = useState('');

  const currentStep = taxationSteps[taxationStep];
  const isComplete = taxationStep >= taxationSteps.length;

  const currentPlayer = useMemo(() => {
    if (!currentStep) return null;
    return players.find(p => p.id === currentStep.from);
  }, [currentStep, players]);

  const targetPlayer = useMemo(() => {
    if (!currentStep) return null;
    return players.find(p => p.id === currentStep.to);
  }, [currentStep, players]);

  const handleSelectCard = useCallback((cardId) => {
    setError('');
    dispatch({ type: ACTIONS.SELECT_TAX_CARD, payload: { cardId } });
  }, [dispatch]);

  const handleSubmit = useCallback(() => {
    if (!currentPlayer || !currentStep) return;

    const selectedCardObjects = currentPlayer.hand.filter(c => selectedCards.includes(c.id));
    const validation = validateTaxCards(selectedCardObjects, currentPlayer.hand, currentStep.count, currentStep.mustBeBest);

    if (!validation.valid) {
      setError(validation.reason);
      return;
    }

    setError('');
    dispatch({ type: ACTIONS.SUBMIT_TAX_CARDS });
  }, [currentPlayer, currentStep, selectedCards, dispatch]);

  const handleConfirm = useCallback(() => {
    dispatch({ type: ACTIONS.CONFIRM_TAXATION });
  }, [dispatch]);

  // Taxation complete — show summary
  if (isComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
        <div className="w-full max-w-lg">
          <div className="text-center mb-6">
            <h2 className="font-medieval text-4xl md:text-5xl text-ink mb-2 tracking-wide">
              Taxation Complete
            </h2>
            <p className="text-ink/70 text-lg font-body italic">
              All card exchanges have been resolved
            </p>
          </div>

          <div className="bg-parchment-texture border-woodcut shadow-2xl p-6 rounded-sm">
            <div className="space-y-3 mb-6">
              {Object.values(state.taxationSelections).map((exchange, idx) => {
                const from = players.find(p => p.id === exchange.from);
                const to = players.find(p => p.id === exchange.to);
                return (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-ink/5 border-b border-ink/10 rounded-sm">
                    <span className="text-ink text-sm font-bold font-body">{from?.name}</span>
                    <ArrowRight className="w-4 h-4 text-ink/60" />
                    <span className="text-ink text-sm font-bold font-body">{to?.name}</span>
                    <span className="text-ink/60 text-xs ml-auto font-body uppercase tracking-wider">
                      {exchange.cards.length} card{exchange.cards.length > 1 ? 's' : ''}
                    </span>
                  </div>
                );
              })}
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
              Begin the Round
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show handoff screen before each step
  if (!handoffAcknowledged && currentPlayer) {
    return (
      <HandoffScreen
        player={currentPlayer}
        dispatch={dispatch}
        message={currentStep?.description}
      />
    );
  }

  if (!currentPlayer || !currentStep) return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-4">
          <h2 className="font-medieval text-3xl md:text-5xl text-ink mb-2 tracking-wide">
            Taxation
          </h2>
          <p className="text-ink/60 text-sm font-body uppercase tracking-widest">
            Step {taxationStep + 1} of {taxationSteps.length}
          </p>
        </div>

        <div className="bg-parchment-texture border-woodcut shadow-2xl p-6 rounded-sm">
          {/* Decree banner */}
          <div className="bg-ink/5 border-y-2 border-ink py-4 mb-5 text-center px-4">
            <p className="text-ink text-xl font-body font-bold italic leading-tight">
              {currentStep.description}
            </p>
          </div>

          {/* From / To display */}
          <div className="flex items-center justify-center gap-6 mb-5">
            <div className="text-center">
              <p className="text-ink font-bold font-body text-sm mb-1">{currentPlayer.name}</p>
              <RankBadge rankKey={currentPlayer.rankKey} rankTitle={currentPlayer.rank} size="small" />
            </div>
            <ArrowRight className="w-6 h-6 text-ink/40" />
            <div className="text-center">
              <p className="text-ink font-bold font-body text-sm mb-1">{targetPlayer?.name}</p>
              <RankBadge rankKey={targetPlayer?.rankKey} rankTitle={targetPlayer?.rank} size="small" />
            </div>
          </div>

          {/* Card selection */}
          <div className="mb-4">
            <p className="text-ink/80 text-sm mb-2 font-body italic text-center">
              Select {currentStep.count} card{currentStep.count > 1 ? 's' : ''} to give
              {currentStep.mustBeBest && <span className="text-vermilion font-bold"> (must be your best)</span>}
            </p>
            <div className="flex flex-wrap gap-2 justify-center min-h-[120px] p-4 bg-ink/5 border border-ink/20 rounded-sm">
              {currentPlayer.hand.map(card => (
                <Card
                  key={card.id}
                  card={card}
                  selected={selectedCards.includes(card.id)}
                  onClick={() => handleSelectCard(card.id)}
                  size="small"
                />
              ))}
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-center justify-center gap-2 p-2 mb-4 bg-vermilion/10 border border-vermilion/30 rounded-sm animate-shake">
              <AlertCircle className="w-4 h-4 text-vermilion shrink-0" />
              <p className="text-vermilion text-sm font-body font-bold">{error}</p>
            </div>
          )}

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={selectedCards.length !== currentStep.count}
            className={`
              w-full py-3.5 rounded-sm font-medieval text-2xl tracking-widest
              transition-all duration-200 flex items-center justify-center gap-2 border-2
              ${selectedCards.length === currentStep.count
                ? 'bg-ink text-white border-ink shadow-md hover:bg-ink-light active:scale-[0.98]'
                : 'bg-transparent border-ink/30 text-ink/50 cursor-not-allowed'
              }
            `}
          >
            <Check className="w-5 h-5" />
            Confirm Selection
          </button>
        </div>
      </div>
    </div>
  );
}
