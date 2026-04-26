import { useMemo } from 'react';
import Card from '../ui/Card.jsx';

/**
 * PlayerHand — Current player's selectable cards, displayed in a fan layout.
 * Cards can be clicked to select/deselect for playing.
 */
export default function PlayerHand({ hand, selectedCards, onSelectCard, disabled }) {
  // Group cards by rank for display hints
  const groupedHand = useMemo(() => {
    const groups = {};
    hand.forEach(card => {
      if (!groups[card.rank]) groups[card.rank] = [];
      groups[card.rank].push(card);
    });
    return groups;
  }, [hand]);

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-1.5 justify-center items-end p-3">
        {hand.map((card, idx) => (
          <div
            key={card.id}
            className="transition-all duration-200"
            style={{
              // Slight overlap on large hands
              marginLeft: hand.length > 12 ? '-4px' : '0',
              zIndex: selectedCards.includes(card.id) ? 50 : idx,
            }}
          >
            <Card
              card={card}
              selected={selectedCards.includes(card.id)}
              disabled={disabled}
              onClick={() => onSelectCard(card.id)}
              size={hand.length > 16 ? 'small' : 'normal'}
            />
          </div>
        ))}
      </div>

      {/* Card count */}
      <div className="text-center mt-1">
        <span className="text-ink/60 text-xs font-body font-bold">
          {hand.length} card{hand.length !== 1 ? 's' : ''} in hand
          {selectedCards.length > 0 && (
            <span className="text-vermilion ml-2">
              • {selectedCards.length} selected
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
