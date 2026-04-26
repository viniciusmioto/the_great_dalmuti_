import { sortHand, getRankTitle, getRankKey } from './deck.js';

/**
 * Deal cards evenly to all players.
 * Returns an array of hands (arrays of card objects).
 * Some players may receive one extra card if the deck doesn't divide evenly.
 */
export function dealCards(deck, playerCount) {
  const hands = Array.from({ length: playerCount }, () => []);
  deck.forEach((card, index) => {
    hands[index % playerCount].push(card);
  });
  return hands.map(hand => sortHand(hand));
}

/**
 * Validate whether a set of selected cards is a legal play.
 *
 * Rules:
 * - All non-jester cards must be the same rank
 * - Jesters are wild and match any rank when played with other cards
 * - Must play the same number of cards as the lead play (if there is one)
 * - Must play a LOWER rank (better) than the lead play
 * - If no lead play, any valid set is allowed
 * - Jesters alone count as rank 13
 *
 * @param {Array} selectedCards - Cards the player wants to play
 * @param {Object|null} currentLeadPlay - { cards, rank, count } or null if leading
 * @returns {{ valid: boolean, reason: string }}
 */
export function isValidPlay(selectedCards, currentLeadPlay) {
  if (!selectedCards || selectedCards.length === 0) {
    return { valid: false, reason: 'No cards selected' };
  }

  const jesters = selectedCards.filter(c => c.rank === 13);
  const nonJesters = selectedCards.filter(c => c.rank !== 13);

  // All cards must be the same rank (excluding jesters)
  if (nonJesters.length > 0) {
    const playRank = nonJesters[0].rank;
    const allSameRank = nonJesters.every(c => c.rank === playRank);
    if (!allSameRank) {
      return { valid: false, reason: 'All cards must be the same rank (jesters are wild)' };
    }
  }

  // Determine the effective rank of this play
  const effectiveRank = nonJesters.length > 0 ? nonJesters[0].rank : 13;

  if (currentLeadPlay === null) {
    // Leading a new trick — any valid set is OK
    return { valid: true, reason: '' };
  }

  // Must match the count of the lead play
  if (selectedCards.length !== currentLeadPlay.count) {
    return {
      valid: false,
      reason: `Must play exactly ${currentLeadPlay.count} card${currentLeadPlay.count > 1 ? 's' : ''}`,
    };
  }

  // Must be a lower rank (better) than the lead play
  if (effectiveRank >= currentLeadPlay.rank) {
    return {
      valid: false,
      reason: `Must play a rank lower (better) than ${currentLeadPlay.rank}`,
    };
  }

  return { valid: true, reason: '' };
}

/**
 * Check if a player's hand contains both jesters (revolution condition).
 */
export function detectRevolution(hand) {
  const jesterCount = hand.filter(c => c.rank === 13).length;
  return jesterCount >= 2;
}

/**
 * Check if the Greater Peon holds both jesters (greater revolution).
 * @param {Object} player - Player object with hand and rank info
 * @param {number} playerIndex - Index of the player
 * @param {number} totalPlayers - Total number of players
 */
export function detectGreaterRevolution(player, playerIndex, totalPlayers) {
  // Greater Peon is the last player (highest index = worst rank)
  const isGreaterPeon = getRankKey(player.rankPosition, totalPlayers) === 'GREATER_PEON';
  return isGreaterPeon && detectRevolution(player.hand);
}

/**
 * Assign rank titles after a round based on the order players went out.
 * @param {Array} finishOrder - Array of player IDs in order they finished
 * @param {number} totalPlayers - Total number of players
 * @returns {Object} Map of playerId → { rankPosition, rankTitle, rankKey }
 */
export function assignRanksAfterRound(finishOrder, totalPlayers) {
  const assignments = {};
  finishOrder.forEach((playerId, position) => {
    assignments[playerId] = {
      rankPosition: position,
      rankTitle: getRankTitle(position, totalPlayers),
      rankKey: getRankKey(position, totalPlayers),
    };
  });
  return assignments;
}

/**
 * Determine taxation requirements based on player ranks.
 * Returns an array of exchange steps.
 *
 * Rules:
 * - Greater Peon gives 2 BEST cards to Greater Dalmuti
 * - Greater Dalmuti gives any 2 cards to Greater Peon
 * - Lesser Peon gives 1 BEST card to Lesser Dalmuti
 * - Lesser Dalmuti gives any 1 card to Lesser Peon
 *
 * For 4 players, all exchanges happen. For 5+, same rules apply.
 */
export function getTaxationSteps(players, totalPlayers) {
  const steps = [];

  // Find players by rank
  const greaterDalmuti = players.find(p => getRankKey(p.rankPosition, totalPlayers) === 'GREATER_DALMUTI');
  const lesserDalmuti = players.find(p => getRankKey(p.rankPosition, totalPlayers) === 'LESSER_DALMUTI');
  const lesserPeon = players.find(p => getRankKey(p.rankPosition, totalPlayers) === 'LESSER_PEON');
  const greaterPeon = players.find(p => getRankKey(p.rankPosition, totalPlayers) === 'GREATER_PEON');

  if (greaterPeon && greaterDalmuti) {
    // Step 1: Greater Peon gives 2 best to Greater Dalmuti
    steps.push({
      type: 'peon_gives',
      from: greaterPeon.id,
      to: greaterDalmuti.id,
      count: 2,
      mustBeBest: true,
      description: `${greaterPeon.name} (Greater Peon) must give their 2 best cards to ${greaterDalmuti.name} (Greater Dalmuti)`,
    });

    // Step 2: Greater Dalmuti gives any 2 to Greater Peon
    steps.push({
      type: 'dalmuti_gives',
      from: greaterDalmuti.id,
      to: greaterPeon.id,
      count: 2,
      mustBeBest: false,
      description: `${greaterDalmuti.name} (Greater Dalmuti) gives any 2 cards to ${greaterPeon.name} (Greater Peon)`,
    });
  }

  if (lesserPeon && lesserDalmuti) {
    // Step 3: Lesser Peon gives 1 best to Lesser Dalmuti
    steps.push({
      type: 'peon_gives',
      from: lesserPeon.id,
      to: lesserDalmuti.id,
      count: 1,
      mustBeBest: true,
      description: `${lesserPeon.name} (Lesser Peon) must give their best card to ${lesserDalmuti.name} (Lesser Dalmuti)`,
    });

    // Step 4: Lesser Dalmuti gives any 1 to Lesser Peon
    steps.push({
      type: 'dalmuti_gives',
      from: lesserDalmuti.id,
      to: lesserPeon.id,
      count: 1,
      mustBeBest: false,
      description: `${lesserDalmuti.name} (Lesser Dalmuti) gives any card to ${lesserPeon.name} (Lesser Peon)`,
    });
  }

  return steps;
}

/**
 * Validate that selected tax cards are the player's best (lowest rank).
 * Used to enforce the rule that peons must give their best cards.
 * @param {Array} selectedCards - Cards selected for taxation
 * @param {Array} hand - Player's full hand
 * @param {number} count - Number of cards required
 * @returns {{ valid: boolean, reason: string }}
 */
export function validateTaxCards(selectedCards, hand, count, mustBeBest) {
  if (selectedCards.length !== count) {
    return { valid: false, reason: `Must select exactly ${count} card${count > 1 ? 's' : ''}` };
  }

  if (!mustBeBest) {
    return { valid: true, reason: '' };
  }

  // Must be the best (lowest rank) cards in hand
  const sorted = sortHand(hand);
  const bestRanks = sorted.slice(0, count).map(c => c.rank);

  // Check that the selected cards' ranks match the best ranks
  const selectedRanks = [...selectedCards.map(c => c.rank)].sort((a, b) => a - b);
  const requiredRanks = [...bestRanks].sort((a, b) => a - b);

  for (let i = 0; i < count; i++) {
    if (selectedRanks[i] !== requiredRanks[i]) {
      return {
        valid: false,
        reason: 'You must give your best (lowest rank) cards',
      };
    }
  }

  return { valid: true, reason: '' };
}

/**
 * Check if the trick should end (all active players have passed).
 */
export function shouldEndTrick(passCount, activePlayerCount) {
  // Trick ends when all other active players have passed
  // (the lead player doesn't pass on their own lead)
  return passCount >= activePlayerCount - 1;
}

/**
 * Get the next active player index, skipping players who have gone out.
 */
export function getNextActivePlayer(players, currentIndex) {
  const total = players.length;
  let next = (currentIndex + 1) % total;
  let safety = 0;

  while (players[next].goneOut && safety < total) {
    next = (next + 1) % total;
    safety++;
  }

  return next;
}

/**
 * Count how many active (not gone out) players remain.
 */
export function getActivePlayerCount(players) {
  return players.filter(p => !p.goneOut).length;
}

/**
 * Calculate score for a player who just went out.
 * Score = number of players still holding cards.
 */
export function calculateScore(players) {
  return players.filter(p => !p.goneOut && p.hand.length > 0).length;
}

/**
 * Draw a single random card from a deck for seating draw purposes.
 * Returns { card, remainingDeck }.
 */
export function drawCardForSeating(deck) {
  if (deck.length === 0) return { card: null, remainingDeck: [] };
  const index = Math.floor(Math.random() * deck.length);
  const card = deck[index];
  const remainingDeck = [...deck.slice(0, index), ...deck.slice(index + 1)];
  return { card, remainingDeck };
}
