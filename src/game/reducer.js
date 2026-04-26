import { buildDeck, shuffle, sortHand, getRankTitle, getRankKey } from './deck.js';
import {
  dealCards,
  isValidPlay,
  detectRevolution,
  assignRanksAfterRound,
  getTaxationSteps,
  validateTaxCards,
  getNextActivePlayer,
  getActivePlayerCount,
  calculateScore,
  drawCardForSeating,
  shouldEndTrick,
} from './engine.js';

// Action types
export const ACTIONS = {
  SET_PLAYERS: 'SET_PLAYERS',
  START_GAME: 'START_GAME',
  DRAW_SEATING_CARD: 'DRAW_SEATING_CARD',
  CONFIRM_SEATING: 'CONFIRM_SEATING',
  DEAL_CARDS: 'DEAL_CARDS',
  DECLARE_REVOLUTION: 'DECLARE_REVOLUTION',
  SKIP_REVOLUTION: 'SKIP_REVOLUTION',
  OFFER_TAXATION: 'OFFER_TAXATION',
  SELECT_TAX_CARD: 'SELECT_TAX_CARD',
  SUBMIT_TAX_CARDS: 'SUBMIT_TAX_CARDS',
  CONFIRM_TAXATION: 'CONFIRM_TAXATION',
  ACKNOWLEDGE_HANDOFF: 'ACKNOWLEDGE_HANDOFF',
  SELECT_CARD: 'SELECT_CARD',
  PLAY_CARDS: 'PLAY_CARDS',
  PASS_TURN: 'PASS_TURN',
  END_TRICK: 'END_TRICK',
  END_ROUND: 'END_ROUND',
  START_NEW_ROUND: 'START_NEW_ROUND',
  END_GAME: 'END_GAME',
  RESET_GAME: 'RESET_GAME',
  DISMISS_REVOLUTION: 'DISMISS_REVOLUTION',
  TOGGLE_SCOREBOARD: 'TOGGLE_SCOREBOARD',
};

// Initial state
export const initialState = {
  phase: 'setup',
  players: [],
  currentLeadPlay: null,
  currentPlayerIndex: 0,
  leadPlayerIndex: 0,
  passCount: 0,
  revolutionActive: false,
  greaterRevolution: false,
  showRevolutionOverlay: false,
  trickPile: [],
  playLog: [],
  roundNumber: 0,
  scoringEnabled: false,
  targetScore: 40,
  roundLimit: 10,
  finishOrder: [],
  selectedCards: [],
  taxationStep: 0,
  taxationSteps: [],
  taxationSelections: {},
  handoffAcknowledged: false,
  seatingDeck: [],
  seatingCards: [],
  seatingDrawIndex: 0,
  showScoreboard: false,
  revolutionChecker: null,
  revolutionCheckIndex: 0,
  lastPlayedBy: null,
};

function addLogEntry(log, message) {
  return [message, ...log].slice(0, 10);
}

export function gameReducer(state, action) {
  switch (action.type) {

    // ─── SETUP ───────────────────────────────────────────────────────
    case ACTIONS.SET_PLAYERS: {
      const { playerNames, scoringEnabled, targetScore, roundLimit } = action.payload;
      const players = playerNames.map((name, i) => ({
        id: i,
        name,
        rank: '',
        rankPosition: i,
        rankKey: '',
        hand: [],
        score: 0,
        passedThisTrick: false,
        goneOut: false,
      }));
      return {
        ...state,
        players,
        scoringEnabled: scoringEnabled || false,
        targetScore: targetScore || 40,
        roundLimit: roundLimit || 10,
      };
    }

    case ACTIONS.START_GAME: {
      const deck = buildDeck();
      return {
        ...state,
        phase: 'seating_draw',
        seatingDeck: shuffle(deck),
        seatingCards: [],
        seatingDrawIndex: 0,
      };
    }

    // ─── SEATING DRAW ────────────────────────────────────────────────
    case ACTIONS.DRAW_SEATING_CARD: {
      const { card, remainingDeck } = drawCardForSeating(state.seatingDeck);
      if (!card) return state;

      const newSeatingCards = [...state.seatingCards, { playerId: state.seatingDrawIndex, card }];
      return {
        ...state,
        seatingDeck: remainingDeck,
        seatingCards: newSeatingCards,
        seatingDrawIndex: state.seatingDrawIndex + 1,
      };
    }

    case ACTIONS.CONFIRM_SEATING: {
      // Sort players by their drawn card rank (lower = better = higher social rank)
      const sorted = [...state.seatingCards].sort((a, b) => a.card.rank - b.card.rank);
      const totalPlayers = state.players.length;

      const players = state.players.map(p => {
        const position = sorted.findIndex(s => s.playerId === p.id);
        return {
          ...p,
          rankPosition: position,
          rank: getRankTitle(position, totalPlayers),
          rankKey: getRankKey(position, totalPlayers),
        };
      });

      // Sort players array by rankPosition for turn order
      players.sort((a, b) => a.rankPosition - b.rankPosition);

      return {
        ...state,
        players,
        phase: 'dealing',
        roundNumber: 1,
        playLog: addLogEntry([], '🏰 The social order has been established!'),
      };
    }

    // ─── DEALING ─────────────────────────────────────────────────────
    case ACTIONS.DEAL_CARDS: {
      const deck = shuffle(buildDeck());
      const hands = dealCards(deck, state.players.length);

      const players = state.players.map((p, i) => ({
        ...p,
        hand: hands[i],
        passedThisTrick: false,
        goneOut: false,
      }));

      // Check for revolution in any player's hand
      let revolutionPlayerId = null;
      let isGreaterRevolution = false;

      for (const player of players) {
        if (detectRevolution(player.hand)) {
          revolutionPlayerId = player.id;
          isGreaterRevolution = player.rankKey === 'GREATER_PEON';
          break;
        }
      }

      return {
        ...state,
        players,
        finishOrder: [],
        selectedCards: [],
        currentLeadPlay: null,
        passCount: 0,
        trickPile: [],
        lastPlayedBy: null,
        revolutionChecker: revolutionPlayerId,
        revolutionCheckIndex: 0,
        phase: revolutionPlayerId !== null ? 'revolution_check' : 'taxation',
        taxationStep: 0,
        taxationSteps: revolutionPlayerId !== null ? [] : getTaxationSteps(players, players.length),
        taxationSelections: {},
        playLog: addLogEntry(state.playLog, `📜 Round ${state.roundNumber} — Cards have been dealt`),
      };
    }

    case ACTIONS.DECLARE_REVOLUTION: {
      const player = state.players.find(p => p.id === state.revolutionChecker);
      const isGreater = player?.rankKey === 'GREATER_PEON';

      let players = [...state.players];
      let log = addLogEntry(state.playLog, `⚔️ ${player.name} declares ${isGreater ? 'GREATER ' : ''}REVOLUTION!`);

      if (isGreater) {
        // Greater Revolution: reverse all ranks
        const totalPlayers = players.length;
        players = players.map(p => {
          const newPosition = totalPlayers - 1 - p.rankPosition;
          return {
            ...p,
            rankPosition: newPosition,
            rank: getRankTitle(newPosition, totalPlayers),
            rankKey: getRankKey(newPosition, totalPlayers),
          };
        });
        players.sort((a, b) => a.rankPosition - b.rankPosition);
        log = addLogEntry(log, '👑 The social order has been reversed!');
      }

      return {
        ...state,
        players,
        revolutionActive: true,
        greaterRevolution: isGreater,
        showRevolutionOverlay: true,
        phase: 'revolution_check',
        playLog: log,
      };
    }

    case ACTIONS.SKIP_REVOLUTION: {
      // Player chose not to declare revolution, proceed to taxation
      return {
        ...state,
        phase: 'taxation',
        taxationSteps: getTaxationSteps(state.players, state.players.length),
        revolutionChecker: null,
      };
    }

    case ACTIONS.DISMISS_REVOLUTION: {
      // After revolution overlay, skip taxation and go to playing
      return {
        ...state,
        showRevolutionOverlay: false,
        phase: 'playing',
        currentPlayerIndex: 0,
        leadPlayerIndex: 0,
        handoffAcknowledged: false,
      };
    }

    // ─── TAXATION ────────────────────────────────────────────────────
    case ACTIONS.SELECT_TAX_CARD: {
      const { cardId } = action.payload;
      const currentSelection = state.selectedCards;

      if (currentSelection.includes(cardId)) {
        return { ...state, selectedCards: currentSelection.filter(id => id !== cardId) };
      }

      const step = state.taxationSteps[state.taxationStep];
      if (!step) return state;

      if (currentSelection.length >= step.count) {
        return state; // Already selected enough
      }

      return { ...state, selectedCards: [...currentSelection, cardId] };
    }

    case ACTIONS.SUBMIT_TAX_CARDS: {
      const step = state.taxationSteps[state.taxationStep];
      if (!step) return state;

      const fromPlayer = state.players.find(p => p.id === step.from);
      const selectedCardObjects = fromPlayer.hand.filter(c => state.selectedCards.includes(c.id));

      const validation = validateTaxCards(selectedCardObjects, fromPlayer.hand, step.count, step.mustBeBest);
      if (!validation.valid) {
        return state; // Invalid — UI should show message
      }

      // Store the selection
      const newTaxSelections = {
        ...state.taxationSelections,
        [state.taxationStep]: {
          from: step.from,
          to: step.to,
          cards: selectedCardObjects,
        },
      };

      const nextStep = state.taxationStep + 1;

      if (nextStep >= state.taxationSteps.length) {
        // All taxation steps complete — resolve exchanges
        let players = state.players.map(p => ({ ...p, hand: [...p.hand] }));

        // Process all exchanges
        Object.values(newTaxSelections).forEach(exchange => {
          const { from, to, cards } = exchange;
          const fromIdx = players.findIndex(p => p.id === from);
          const toIdx = players.findIndex(p => p.id === to);

          // Remove cards from sender
          players[fromIdx] = {
            ...players[fromIdx],
            hand: players[fromIdx].hand.filter(c => !cards.some(ec => ec.id === c.id)),
          };

          // Add cards to receiver
          players[toIdx] = {
            ...players[toIdx],
            hand: sortHand([...players[toIdx].hand, ...cards]),
          };
        });

        // Re-sort all hands
        players = players.map(p => ({ ...p, hand: sortHand(p.hand) }));

        return {
          ...state,
          players,
          taxationSelections: newTaxSelections,
          taxationStep: nextStep,
          selectedCards: [],
          phase: 'taxation_complete',
          playLog: addLogEntry(state.playLog, '💰 Taxation has been resolved'),
        };
      }

      return {
        ...state,
        taxationSelections: newTaxSelections,
        taxationStep: nextStep,
        selectedCards: [],
        handoffAcknowledged: false,
      };
    }

    case ACTIONS.CONFIRM_TAXATION: {
      return {
        ...state,
        phase: 'playing',
        currentPlayerIndex: 0, // Greater Dalmuti leads first
        leadPlayerIndex: 0,
        handoffAcknowledged: false,
        selectedCards: [],
        currentLeadPlay: null,
        passCount: 0,
      };
    }

    // ─── PLAYING ─────────────────────────────────────────────────────
    case ACTIONS.ACKNOWLEDGE_HANDOFF: {
      return { ...state, handoffAcknowledged: true, selectedCards: [] };
    }

    case ACTIONS.SELECT_CARD: {
      const { cardId } = action.payload;
      const currentSelection = state.selectedCards;

      if (currentSelection.includes(cardId)) {
        return { ...state, selectedCards: currentSelection.filter(id => id !== cardId) };
      }

      return { ...state, selectedCards: [...currentSelection, cardId] };
    }

    case ACTIONS.PLAY_CARDS: {
      const currentPlayer = state.players[state.currentPlayerIndex];
      const selectedCardObjects = currentPlayer.hand.filter(c => state.selectedCards.includes(c.id));

      const validation = isValidPlay(selectedCardObjects, state.currentLeadPlay);
      if (!validation.valid) {
        return state; // Invalid play — UI should show message
      }

      // Determine effective rank
      const nonJesters = selectedCardObjects.filter(c => c.rank !== 13);
      const effectiveRank = nonJesters.length > 0 ? nonJesters[0].rank : 13;

      // Remove played cards from hand
      const newHand = currentPlayer.hand.filter(c => !state.selectedCards.includes(c.id));

      let players = state.players.map((p, i) => {
        if (i === state.currentPlayerIndex) {
          return { ...p, hand: newHand, passedThisTrick: false };
        }
        return p;
      });

      // Build the new lead play
      const newLeadPlay = {
        cards: selectedCardObjects,
        rank: effectiveRank,
        count: selectedCardObjects.length,
        playedBy: currentPlayer.id,
        playerName: currentPlayer.name,
      };

      // Card name for the log
      const cardName = nonJesters.length > 0 ? nonJesters[0].name : 'Jester';
      const jesterCount = selectedCardObjects.filter(c => c.rank === 13).length;
      let logMsg = `🃏 ${currentPlayer.name} played ${selectedCardObjects.length}× ${cardName}`;
      if (jesterCount > 0 && nonJesters.length > 0) {
        logMsg += ` (with ${jesterCount} Jester${jesterCount > 1 ? 's' : ''})`;
      }

      let log = addLogEntry(state.playLog, logMsg);

      // Check if player went out
      let finishOrder = [...state.finishOrder];
      if (newHand.length === 0) {
        finishOrder.push(currentPlayer.id);
        players = players.map((p, i) => {
          if (i === state.currentPlayerIndex) {
            return { ...p, goneOut: true };
          }
          return p;
        });

        const rankTitle = getRankTitle(finishOrder.length - 1, players.length);
        log = addLogEntry(log, `👑 ${currentPlayer.name} goes out as ${rankTitle}!`);

        // Check if scoring is enabled
        let scoreToAdd = 0;
        if (state.scoringEnabled) {
          scoreToAdd = calculateScore(players);
          players = players.map((p, i) => {
            if (i === state.currentPlayerIndex) {
              return { ...p, score: p.score + scoreToAdd };
            }
            return p;
          });
        }
      }

      // Check if only 1 player remains (round over)
      const activePlayers = players.filter(p => !p.goneOut);
      if (activePlayers.length <= 1) {
        // Last player is Greater Peon
        if (activePlayers.length === 1) {
          finishOrder.push(activePlayers[0].id);
        }

        return {
          ...state,
          players,
          currentLeadPlay: newLeadPlay,
          selectedCards: [],
          finishOrder,
          playLog: log,
          lastPlayedBy: currentPlayer.id,
          phase: 'round_end',
        };
      }

      // Move to next player, reset pass count since someone played
      const nextPlayerIndex = getNextActivePlayer(players, state.currentPlayerIndex);

      return {
        ...state,
        players,
        currentLeadPlay: newLeadPlay,
        leadPlayerIndex: state.currentPlayerIndex,
        currentPlayerIndex: nextPlayerIndex,
        passCount: 0,
        selectedCards: [],
        finishOrder,
        trickPile: [...state.trickPile, ...selectedCardObjects],
        playLog: log,
        handoffAcknowledged: false,
        lastPlayedBy: currentPlayer.id,
      };
    }

    case ACTIONS.PASS_TURN: {
      const currentPlayer = state.players[state.currentPlayerIndex];
      const log = addLogEntry(state.playLog, `⏭️ ${currentPlayer.name} passes`);

      const players = state.players.map((p, i) => {
        if (i === state.currentPlayerIndex) {
          return { ...p, passedThisTrick: true };
        }
        return p;
      });

      const newPassCount = state.passCount + 1;
      const activeCount = getActivePlayerCount(players);

      // Check if trick should end (everyone except the lead player passed)
      if (shouldEndTrick(newPassCount, activeCount)) {
        // The last player who played leads the next trick
        const leadPlayer = players.findIndex(p => p.id === state.currentLeadPlay?.playedBy);
        const nextLeader = leadPlayer !== -1 ? leadPlayer : state.leadPlayerIndex;

        return {
          ...state,
          players: players.map(p => ({ ...p, passedThisTrick: false })),
          currentLeadPlay: null,
          currentPlayerIndex: nextLeader,
          leadPlayerIndex: nextLeader,
          passCount: 0,
          selectedCards: [],
          trickPile: [],
          playLog: addLogEntry(log, `🔄 Trick cleared — ${players[nextLeader].name} leads`),
          handoffAcknowledged: false,
          lastPlayedBy: null,
        };
      }

      const nextPlayerIndex = getNextActivePlayer(players, state.currentPlayerIndex);

      return {
        ...state,
        players,
        currentPlayerIndex: nextPlayerIndex,
        passCount: newPassCount,
        selectedCards: [],
        playLog: log,
        handoffAcknowledged: false,
      };
    }

    // ─── ROUND END ───────────────────────────────────────────────────
    case ACTIONS.END_ROUND: {
      const totalPlayers = state.players.length;
      const rankAssignments = assignRanksAfterRound(state.finishOrder, totalPlayers);

      const players = state.players.map(p => {
        const assignment = rankAssignments[p.id];
        if (assignment) {
          return {
            ...p,
            rankPosition: assignment.rankPosition,
            rank: assignment.rankTitle,
            rankKey: assignment.rankKey,
          };
        }
        return p;
      });

      // Sort by new rank position
      players.sort((a, b) => a.rankPosition - b.rankPosition);

      return {
        ...state,
        players,
        playLog: addLogEntry(state.playLog, `📊 Round ${state.roundNumber} complete — New ranks assigned`),
      };
    }

    case ACTIONS.START_NEW_ROUND: {
      // Check if game should end
      if (state.scoringEnabled) {
        const maxScore = Math.max(...state.players.map(p => p.score));
        if (maxScore >= state.targetScore || state.roundNumber >= state.roundLimit) {
          return { ...state, phase: 'game_over' };
        }
      }

      return {
        ...state,
        phase: 'dealing',
        roundNumber: state.roundNumber + 1,
        revolutionActive: false,
        greaterRevolution: false,
        currentLeadPlay: null,
        passCount: 0,
        trickPile: [],
        finishOrder: [],
        selectedCards: [],
        handoffAcknowledged: false,
        lastPlayedBy: null,
      };
    }

    case ACTIONS.END_GAME: {
      return { ...state, phase: 'game_over' };
    }

    case ACTIONS.RESET_GAME: {
      return { ...initialState };
    }

    case ACTIONS.TOGGLE_SCOREBOARD: {
      return { ...state, showScoreboard: !state.showScoreboard };
    }

    default:
      return state;
  }
}
