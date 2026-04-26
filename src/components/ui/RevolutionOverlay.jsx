import { useEffect, useState } from 'react';
import { Swords } from 'lucide-react';

/**
 * Dramatic full-screen revolution announcement overlay.
 * Redesigned as a stamped parchment decree.
 * Auto-dismisses after 4 seconds or on click/tap.
 */
export default function RevolutionOverlay({ isGreater, onDismiss }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    requestAnimationFrame(() => setVisible(true));

    const timer = setTimeout(() => {
      onDismiss();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      onClick={onDismiss}
      className={`
        fixed inset-0 z-50 flex items-center justify-center
        bg-black/90 backdrop-blur-sm cursor-pointer
        transition-opacity duration-500 p-4
        ${visible ? 'opacity-100' : 'opacity-0'}
      `}
    >
      <div className={`
        flex flex-col items-center gap-6 p-8 md:p-16 bg-parchment-texture border-woodcut shadow-2xl
        transition-all duration-700 ease-out max-w-3xl text-center
        ${visible ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}
      `}>
        {/* Crossed swords in ink */}
        <Swords className="w-24 h-24 text-vermilion" strokeWidth={1.5} />

        {/* Title */}
        <h1 className={`
          font-medieval text-center leading-none
          ${isGreater ? 'text-5xl md:text-8xl' : 'text-5xl md:text-7xl'}
          text-vermilion
        `}>
          {isGreater ? 'Greater ' : ''}Revolution!
        </h1>

        <div className="w-full h-1 bg-ink opacity-20 my-2" />

        {/* Subtitle */}
        <p className="text-xl md:text-3xl text-ink font-body italic max-w-xl">
          {isGreater
            ? 'The social order has been reversed! The Peon becomes the Dalmuti!'
            : 'Taxation has been cancelled for this round! The peasants rejoice!'
          }
        </p>

        {/* Dismiss hint */}
        <p className="text-sm text-ink/60 mt-4 animate-pulse font-body uppercase tracking-widest">
          Tap anywhere to continue
        </p>
      </div>
    </div>
  );
}
