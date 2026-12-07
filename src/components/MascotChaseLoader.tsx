import { motion } from 'motion/react';

interface MascotChaseLoaderProps {
  label?: string;
  sublabel?: string;
  size?: 'md' | 'lg' | 'xl';
}

function MiniGingerCat() {
  return (
    <img
      src="/assets/aistudio/d81851fcc5145e5534f60261416417a7_0046d0c8.png"
      alt=""
      className="h-full w-full object-contain drop-shadow-xs"
      draggable={false}
      aria-hidden="true"
    />
  );
}

function MiniHeartFox() {
  return (
    <img
      src="/assets/aistudio/fox_mascot_transparent.png"
      alt=""
      className="h-full w-full object-contain drop-shadow-xs"
      draggable={false}
      aria-hidden="true"
    />
  );
}

export function MascotChaseLoader({
  label = 'Scouting campus records...',
  sublabel,
  size = 'lg',
}: MascotChaseLoaderProps) {
  const trackSizeClass =
    size === 'xl'
      ? 'h-56 w-56 sm:h-64 sm:w-64'
      : size === 'lg'
        ? 'h-48 w-48 sm:h-52 sm:w-52'
        : 'h-40 w-40';
  const mascotSizeClass =
    size === 'xl'
      ? 'h-18 w-18 sm:h-20 sm:w-20'
      : size === 'lg'
        ? 'h-16 w-16'
        : 'h-13 w-13';
  const centerHubClass =
    size === 'xl' ? 'h-24 w-24 sm:h-28 sm:w-28' : 'h-20 w-20';
  const orbitDuration = 3.2;

  return (
    <div
      className="flex flex-col items-center justify-center text-center select-none"
      role="status"
      aria-live="polite"
    >
      <div className={`relative flex items-center justify-center ${trackSizeClass}`}>
        {/* Dashed circular chase track */}
        <div
          className="absolute inset-7 rounded-full border-2 border-dashed border-teal-400/80"
          aria-hidden="true"
        />

        {/* Subtle inner center glow */}
        <div
          className={`flex flex-col items-center justify-center rounded-full bg-white/95 px-2.5 text-center shadow-sm ring-1 ring-teal-200 ${centerHubClass}`}
          aria-hidden="true"
        >
          <span
            className={`font-display font-bold tracking-tight text-teal-900 ${
              size === 'xl' ? 'text-xs sm:text-sm' : 'text-[11px]'
            }`}
          >
            Find What&apos;s Lost
          </span>
        </div>

        {/* Orbiting Ring Container */}
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: orbitDuration,
            ease: 'linear',
          }}
        >
          {/* Cat running at top of the circle (counter-rotated to stay upright) */}
          <div className={`absolute top-0 left-1/2 -translate-x-1/2 ${mascotSizeClass}`}>
            <motion.div
              className="h-full w-full"
              animate={{ rotate: -360 }}
              transition={{
                repeat: Infinity,
                duration: orbitDuration,
                ease: 'linear',
              }}
            >
              <motion.div
                className="h-full w-full"
                animate={{
                  y: [0, -7, 0, -5, 0],
                  rotate: [-5, 5, -5],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 0.65,
                  ease: 'easeInOut',
                }}
              >
                <MiniGingerCat />
              </motion.div>
            </motion.div>
          </div>

          {/* Fox chasing at bottom of the circle (counter-rotated to stay upright) */}
          <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${mascotSizeClass}`}>
            <motion.div
              className="h-full w-full"
              animate={{ rotate: -360 }}
              transition={{
                repeat: Infinity,
                duration: orbitDuration,
                ease: 'linear',
              }}
            >
              <motion.div
                className="h-full w-full"
                animate={{
                  y: [-5, 0, -7, 0, -5],
                  rotate: [5, -5, 5],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 0.65,
                  ease: 'easeInOut',
                }}
              >
                <MiniHeartFox />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {label ? (
        <p className="mt-4 font-display text-sm font-semibold text-slate-900 sm:text-base">
          {label}
        </p>
      ) : null}
      {sublabel ? (
        <p className="mt-1 max-w-sm text-xs text-slate-600">{sublabel}</p>
      ) : null}
    </div>
  );
}
