import { useState } from 'react';
import { motion } from 'motion/react';

export type MascotMood = 'idle' | 'searching' | 'found';

interface MascotPairProps {
  mood: MascotMood;
}

export function CampusMascots({ mood }: MascotPairProps) {
  const [catBoop, setCatBoop] = useState(false);
  const [foxBoop, setFoxBoop] = useState(false);

  const isSearching = mood === 'searching';
  const isFound = mood === 'found';

  return (
    <div
      className="flex items-end justify-center gap-3 sm:gap-5 select-none"
      aria-label="Animated ginger-white cat and heart-tailed white fox mascots"
    >
      {/* Ginger & White Cat Mascot (user artwork) */}
      <motion.button
        type="button"
        onClick={() => {
          setCatBoop(true);
          setTimeout(() => setCatBoop(false), 650);
        }}
        title="Click to say hi to the Cat mascot"
        className="group relative cursor-pointer rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-teal-700"
        initial={{ opacity: 0, y: 16 }}
        animate={{
          opacity: 1,
          y: catBoop ? -12 : isFound ? [0, -10, 0] : [0, -4, 0],
        }}
        transition={
          catBoop
            ? { type: 'spring', stiffness: 420, damping: 15 }
            : {
                y: {
                  repeat: isFound ? 2 : Infinity,
                  repeatType: 'mirror',
                  duration: isSearching ? 0.85 : 2.5,
                  ease: 'easeInOut',
                },
                opacity: { duration: 0.35 },
              }
        }
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
      >
        <motion.img
          src="/assets/aistudio/d81851fcc5145e5534f60261416417a7_0046d0c8.png"
          alt="Ginger and white cat mascot"
          className="h-32 w-32 object-contain drop-shadow-xs sm:h-36 sm:w-36"
          draggable={false}
          animate={{
            rotate: isSearching ? [-6, 4, -6] : catBoop ? [0, -8, 8, 0] : [-2, 2, -2],
          }}
          transition={
            catBoop
              ? { duration: 0.45, ease: 'easeInOut' }
              : {
                  repeat: Infinity,
                  duration: isSearching ? 1.0 : 3.2,
                  ease: 'easeInOut',
                }
          }
        />
      </motion.button>

      {/* Heart-Tailed White & Pink Fox Mascot (user artwork) */}
      <motion.button
        type="button"
        onClick={() => {
          setFoxBoop(true);
          setTimeout(() => setFoxBoop(false), 650);
        }}
        title="Click to say hi to the Fox mascot"
        className="group relative cursor-pointer rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-teal-700"
        initial={{ opacity: 0, y: 18 }}
        animate={{
          opacity: 1,
          y: foxBoop ? -12 : isFound ? [0, -10, 0] : [0, -5, 0],
        }}
        transition={
          foxBoop
            ? { type: 'spring', stiffness: 420, damping: 15 }
            : {
                y: {
                  repeat: isFound ? 2 : Infinity,
                  repeatType: 'mirror',
                  duration: isSearching ? 0.8 : 2.8,
                  delay: 0.3,
                  ease: 'easeInOut',
                },
                opacity: { duration: 0.4, delay: 0.08 },
              }
        }
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
      >
        <motion.img
          src="/assets/aistudio/fox_mascot_transparent.png"
          alt="White and pink heart-tailed fox mascot"
          className="h-32 w-32 object-contain drop-shadow-xs sm:h-36 sm:w-36"
          draggable={false}
          animate={{
            rotate: isSearching ? [6, -4, 6] : foxBoop ? [0, 8, -8, 0] : [2, -2, 2],
          }}
          transition={
            foxBoop
              ? { duration: 0.45, ease: 'easeInOut' }
              : {
                  repeat: Infinity,
                  duration: isSearching ? 1.0 : 3.4,
                  ease: 'easeInOut',
                }
          }
        />
      </motion.button>
    </div>
  );
}
