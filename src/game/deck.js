// Card rank names for the medieval hierarchy
export const CARD_NAMES = {
  1: 'The Great Dalmuti',
  2: 'Archbishop',
  3: 'Earl Marshal',
  4: 'Baroness',
  5: 'Abbess',
  6: 'Knight',
  7: 'Seamstress',
  8: 'Mason',
  9: 'Cook',
  10: 'Shepherdess',
  11: 'Stonecutter',
  12: 'Peasant',
  13: 'Jester',
};

// Rank title assignments based on position and player count
export const RANK_TITLES = {
  GREATER_DALMUTI: 'Greater Dalmuti',
  LESSER_DALMUTI: 'Lesser Dalmuti',
  MERCHANT: 'Merchant',
  LESSER_PEON: 'Lesser Peon',
  GREATER_PEON: 'Greater Peon',
};

// Total cards in the deck: 80
export const TOTAL_CARDS = 80;

// Color mapping for card ranks — used for visual styling
export const RANK_COLORS = {
  1: { pigment: 'vermilion', border: 'bg-vermilion', text: 'text-vermilion' },
  2: { pigment: 'ultramarine', border: 'bg-ultramarine', text: 'text-ink' },
  3: { pigment: 'verdigris', border: 'bg-verdigris', text: 'text-ink' },
  4: { pigment: 'ochre', border: 'bg-ochre', text: 'text-ink' },
  5: { pigment: 'ultramarine', border: 'bg-ultramarine', text: 'text-ink' },
  6: { pigment: 'verdigris', border: 'bg-verdigris', text: 'text-ink' },
  7: { pigment: 'ochre', border: 'bg-ochre', text: 'text-ink' },
  8: { pigment: 'vermilion', border: 'bg-vermilion', text: 'text-ink' },
  9: { pigment: 'ultramarine', border: 'bg-ultramarine', text: 'text-ink' },
  10: { pigment: 'verdigris', border: 'bg-verdigris', text: 'text-ink' },
  11: { pigment: 'ochre', border: 'bg-ochre', text: 'text-ink' },
  12: { pigment: 'vermilion', border: 'bg-vermilion', text: 'text-vermilion' },
  13: { pigment: 'jester-purple', border: 'bg-jester-purple', text: 'text-vermilion' },
};

/**
 * Build the full 80-card deck.
 * Rank N has N copies (1–12), plus 2 Jesters (rank 13).
 * Each card gets a unique ID.
 */
export function buildDeck() {
  const deck = [];
  let id = 0;

  for (let rank = 1; rank <= 12; rank++) {
    for (let i = 0; i < rank; i++) {
      deck.push({
        id: id++,
        rank,
        name: CARD_NAMES[rank],
      });
    }
  }

  // 2 Jesters
  deck.push({ id: id++, rank: 13, name: CARD_NAMES[13] });
  deck.push({ id: id++, rank: 13, name: CARD_NAMES[13] });

  return deck;
}

/**
 * Fisher-Yates shuffle — returns a new shuffled array.
 */
export function shuffle(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Sort a hand by rank ascending (best cards first: lower rank = better).
 */
export function sortHand(hand) {
  return [...hand].sort((a, b) => a.rank - b.rank);
}

/**
 * Get the display name for a card rank.
 */
export function getCardDisplayName(rank) {
  return CARD_NAMES[rank] || `Rank ${rank}`;
}

/**
 * Get rank title based on finish position and total player count.
 * Position is 0-indexed.
 */
export function getRankTitle(position, totalPlayers) {
  if (position === 0) return RANK_TITLES.GREATER_DALMUTI;
  if (position === 1) return RANK_TITLES.LESSER_DALMUTI;
  if (position === totalPlayers - 1) return RANK_TITLES.GREATER_PEON;
  if (position === totalPlayers - 2) return RANK_TITLES.LESSER_PEON;
  return RANK_TITLES.MERCHANT;
}

/**
 * Get rank title key for a position — used for styling lookups.
 */
export function getRankKey(position, totalPlayers) {
  if (position === 0) return 'GREATER_DALMUTI';
  if (position === 1) return 'LESSER_DALMUTI';
  if (position === totalPlayers - 1) return 'GREATER_PEON';
  if (position === totalPlayers - 2) return 'LESSER_PEON';
  return 'MERCHANT';
}
