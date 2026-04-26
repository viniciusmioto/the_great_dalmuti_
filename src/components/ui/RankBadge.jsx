import { Crown, Shield, Coins, ChevronDown, Link2 } from 'lucide-react';

const RANK_STYLES = {
  GREATER_DALMUTI: {
    bg: 'bg-vermilion border-woodcut',
    text: 'text-white',
    icon: Crown,
  },
  LESSER_DALMUTI: {
    bg: 'bg-parchment-texture border-woodcut',
    text: 'text-ink',
    icon: Shield,
  },
  MERCHANT: {
    bg: 'bg-parchment-dark border border-ink',
    text: 'text-ink',
    icon: Coins,
  },
  LESSER_PEON: {
    bg: 'bg-wood-light border border-ink',
    text: 'text-white',
    icon: ChevronDown,
  },
  GREATER_PEON: {
    bg: 'bg-ink border-woodcut outline-parchment/30',
    text: 'text-white',
    icon: Link2,
  },
};

/**
 * Rank badge showing a player's current social rank with icon and title.
 * Redesigned to look like a stamped tag or seal.
 */
export default function RankBadge({ rankKey, rankTitle, size = 'normal' }) {
  const style = RANK_STYLES[rankKey] || RANK_STYLES.MERCHANT;
  const Icon = style.icon;

  const sizeClasses = size === 'small'
    ? 'text-[10px] px-1.5 py-0.5 gap-1'
    : 'text-xs px-2.5 py-0.5 gap-1.5';

  const iconSize = size === 'small' ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5';

  return (
    <span
      className={`
        inline-flex items-center rounded-sm shadow-sm
        ${style.bg} ${style.text}
        ${sizeClasses}
      `}
    >
      <Icon className={iconSize} strokeWidth={2} />
      <span className="whitespace-nowrap font-bold tracking-wide">{rankTitle}</span>
    </span>
  );
}
