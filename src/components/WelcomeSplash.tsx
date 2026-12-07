import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { MascotChaseLoader } from './MascotChaseLoader.tsx';

interface WelcomeSplashProps {
  onSkip: () => void;
}

export function WelcomeSplash({ onSkip }: WelcomeSplashProps) {
  const [secondsLeft, setSecondsLeft] = useState(15);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Reveal "Go to Portal" option after 7 seconds have elapsed
  const showGoToPortal = secondsLeft <= 8;

  return (
    <motion.div
      key="welcome-splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.01 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-teal-100 via-teal-50 to-white px-6 py-7 text-center sm:px-12 sm:py-9"
    >
      {/* Ambient full-screen teal background circles */}
      <div
        className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 -bottom-32 h-[28rem] w-[28rem] rounded-full bg-teal-400/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Top Welcome Headline */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex flex-col items-center"
      >
        <div className="mb-1.5 text-xs font-semibold tracking-wider text-teal-800 sm:text-sm">
          Welcome to
        </div>
        <h1 className="text-balance text-4xl font-bold tracking-tight text-teal-950 sm:text-5xl">
          Find What&apos;s Lost
        </h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Getting our campus scouts ready to help match your lost items by
          description or photo.
        </p>
      </motion.div>

      {/* Center Full-Screen Chasing Mascots */}
      <div className="relative flex flex-1 items-center justify-center py-2">
        <MascotChaseLoader
          size="xl"
          label="Preparing campus registry..."
          sublabel="Loading found items & pickup desk directory"
        />
      </div>

      {/* Bottom Progress & Delayed Go to Portal Action */}
      <div className="relative flex w-full max-w-md flex-col items-center">
        <div className="h-2 w-full overflow-hidden rounded-full bg-teal-200/80">
          <motion.div
            className="h-full rounded-full bg-teal-700"
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 15, ease: 'linear' }}
          />
        </div>

        <div className="mt-3 flex min-h-9 w-full items-center justify-between gap-4">
          <span className="font-mono text-xs font-medium text-teal-900 tabular-nums">
            Opening main portal in {secondsLeft}s
          </span>

          <AnimatePresence mode="wait">
            {showGoToPortal ? (
              <motion.button
                key="go-to-portal-btn"
                type="button"
                onClick={onSkip}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
              >
                Go to Portal
                <ArrowRight className="h-3.5 w-3.5" />
              </motion.button>
            ) : (
              <motion.span
                key="skip-unlock-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="font-mono text-xs text-teal-800/75 tabular-nums whitespace-nowrap shrink-0"
              >
                Skip unlocks in {secondsLeft - 8}s
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
