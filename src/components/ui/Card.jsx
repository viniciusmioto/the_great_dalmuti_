import { useMemo } from 'react';
import { RANK_COLORS } from '../../game/deck.js';
import { Drama } from 'lucide-react';

/**
 * Card component using actual card artwork from /deck/.
 * Ranks 1–12 use /deck/{rank}.svg images.
 * Jester (rank 13) uses a styled fallback since no 13.svg exists.
 * Face-down cards use /deck/back.svg.
 */
export default function Card({
  card,
  faceDown = false,
  selected = false,
  disabled = false,
  onClick,
  size = 'normal',
}) {
  const dimensions = useMemo(() => {
    switch (size) {
      case 'small': return { className: 'w-16 h-24', imgClass: 'w-16 h-24' };
      case 'large': return { className: 'w-28 h-40', imgClass: 'w-28 h-40' };
      default: return { className: 'w-20 h-28', imgClass: 'w-20 h-28' };
    }
  }, [size]);

  // Face-down card
  if (faceDown) {
    return (
      <div
        className={`
          ${dimensions.className} rounded-sm border border-ink/40 shadow-md
          overflow-hidden transition-all duration-200
          ${disabled ? 'opacity-50' : 'opacity-100'}
        `}
      >
        <img
          src="/deck/back.svg"
          alt="Card back"
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>
    );
  }

  const isJester = card?.rank === 13;
  const hasImage = card?.rank >= 1 && card?.rank <= 12;

  // Jester fallback (no image file)
  if (isJester) {
    const colors = RANK_COLORS[13];
    return (
      <div
        onClick={disabled ? undefined : onClick}
        className={`
          relative ${dimensions.className} rounded-sm border border-ink/40 shadow-md
          bg-parchment-texture flex flex-col items-center justify-center
          overflow-hidden cursor-pointer select-none
          transition-all duration-200
          ${selected
            ? 'ring-2 ring-ochre ring-offset-2 -translate-y-2 shadow-xl'
            : ''
          }
          ${disabled
            ? 'opacity-60 cursor-not-allowed grayscale-[0.3]'
            : 'hover:-translate-y-1 hover:shadow-lg active:translate-y-0'
          }
        `}
      >
        <Drama
          className={`${colors.text} ${size === 'small' ? 'w-6 h-6' : 'w-10 h-10'}`}
          strokeWidth={1.5}
        />
        <span className={`font-medieval ${colors.text} ${size === 'small' ? 'text-[7px]' : 'text-[9px]'} mt-1`}>
          Jester
        </span>
      </div>
    );
  }

  // Image-based card (ranks 1–12)
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`
        relative ${dimensions.className} rounded-sm border border-ink/40 shadow-md
        overflow-hidden cursor-pointer select-none
        transition-all duration-200
        ${selected
          ? 'ring-2 ring-ochre ring-offset-2 -translate-y-2 shadow-xl'
          : ''
        }
        ${disabled
          ? 'opacity-60 cursor-not-allowed grayscale-[0.3]'
          : 'hover:-translate-y-1 hover:shadow-lg active:translate-y-0'
        }
      `}
    >
      <img
        src={`/deck/${card.rank}.svg`}
        alt={card.name}
        className="w-full h-full object-cover"
        draggable={false}
      />
    </div>
  );
}
