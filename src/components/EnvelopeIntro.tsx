import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioManager } from '../utils/audio';
import { useWedding } from '../context/WeddingContext';

interface EnvelopeIntroProps {
  onComplete?: () => void;
  onOpeningStart?: () => void;
}

export const EnvelopeIntro: React.FC<EnvelopeIntroProps> = ({ onComplete, onOpeningStart }) => {
  const { wedding } = useWedding();
  const isAtelier = wedding.theme.envelope?.variant === 'atelier';

  // Always start sealed on page refresh so animation runs fresh every time
  const [stage, setStage] = useState<'sealed' | 'opening' | 'dismissed'>('sealed');
  const openedRef = useRef(false);

  // Track audio state reactively
  const [isPlaying, setIsPlaying] = useState(audioManager.isPlaying);
  const [isMuted, setIsMuted] = useState(audioManager.isMuted);

  useEffect(() => {
    audioManager.init(wedding.audio?.src);

    if (stage !== 'dismissed') {
      document.body.style.overflow = 'hidden';
    }

    const unsubscribe = audioManager.subscribe(() => {
      setIsPlaying(audioManager.isPlaying);
      setIsMuted(audioManager.isMuted);
    });

    (window as any).replayWeddingEnvelope = () => {
      openedRef.current = false;
      setStage('sealed');
      document.body.style.overflow = 'hidden';
    };

    return () => {
      document.body.style.overflow = '';
      unsubscribe();
      delete (window as any).replayWeddingEnvelope;
    };
  }, [stage, wedding.audio?.src]);

  const handleOpenEnvelope = () => {
    if (openedRef.current || stage !== 'sealed') return;
    openedRef.current = true;

    try {
      if (!audioManager.isMuted) {
        audioManager.play();
      }
    } catch (e) {
      console.warn('Audio play failed:', e);
    }

    // Classic variant gets confetti burst; Atelier stays serene & airy like inviteatelier.co
    if (!isAtelier) {
      try {
        confetti({
          particleCount: 55,
          spread: 90,
          origin: { y: 0.52 },
          colors: ['#B91C1C', '#991B1B', '#E5A93C', '#F5EDE4', '#FFFFFF'],
          startVelocity: 30,
          gravity: 0.75,
          ticks: 160,
          disableForReducedMotion: true,
        });
      } catch (e) {}
    }

    setStage('opening');
    if (onOpeningStart) onOpeningStart();

    setTimeout(() => {
      setStage('dismissed');
      document.body.style.overflow = '';
      if (onComplete) onComplete();
    }, isAtelier ? 1500 : 1150);
  };

  const handleTrigger = (e?: React.SyntheticEvent) => {
    if (e) e.stopPropagation();
    handleOpenEnvelope();
  };

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStage('dismissed');
    document.body.style.overflow = '';
    if (onComplete) onComplete();
  };

  const handleAudioToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    audioManager.toggle();
  };

  if (stage === 'dismissed') {
    return null;
  }

  // 350gsm Felt-Pressed Cotton Paper Surface
  const paperTextureStyle: React.CSSProperties = {
    backgroundImage: `url('/assets/cotton-paper-texture.jpg')`,
    backgroundSize: '750px auto',
    backgroundColor: isAtelier ? '#EFE9DB' : '#F7F3EE',
  };

  // ================= ATELIER 3D HINGED ENVELOPE (inviteatelier.co style) =================
  if (isAtelier) {
    return (
      <AnimatePresence>
        <motion.div
          key="atelier-3d-envelope"
          initial={{ opacity: 1 }}
          animate={
            stage === 'opening'
              ? {
                  opacity: [1, 1, 0],
                  transition: { duration: 1.5, times: [0, 0.58, 1], ease: 'easeInOut' },
                }
              : { opacity: 1 }
          }
          className={`fixed inset-0 z-[100] w-screen h-screen overflow-hidden select-none ${
            stage === 'sealed' ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
          }`}
          style={{ perspective: '2000px', backgroundColor: '#F3EFE6' }}
          onClick={stage === 'sealed' ? handleTrigger : undefined}
        >
          {/* Soft warm interior ivory glow revealed as the top flap lifts */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 50% 44%, #FAF7F0 0%, #EFE9DC 65%, #E4DAC6 100%)',
            }}
          />

          {/* Subtle minimal Skip button */}
          <button
            onClick={handleSkip}
            className="fixed top-4 sm:top-6 right-4 sm:right-8 z-[110] flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#3A3528]/10 hover:bg-[#3A3528]/20 backdrop-blur-sm border border-[#3A3528]/15 text-[#4A4333] text-[10px] font-sans tracking-[0.22em] uppercase transition-all cursor-pointer pointer-events-auto"
            aria-label="Skip into website"
          >
            <span>Skip</span>
            <ArrowRight className="w-3 h-3" />
          </button>

          {/* Subtle minimal Audio toggle */}
          <button
            onClick={handleAudioToggle}
            className="fixed top-4 sm:top-6 left-4 sm:left-8 z-[110] flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3A3528]/10 hover:bg-[#3A3528]/20 backdrop-blur-sm border border-[#3A3528]/15 text-[#4A4333] text-[10px] font-sans tracking-[0.18em] uppercase transition-all cursor-pointer pointer-events-auto"
            aria-label={isMuted || !isPlaying ? 'Unmute wedding music' : 'Mute wedding music'}
          >
            {isMuted || !isPlaying ? (
              <VolumeX className="w-3.5 h-3.5 opacity-70" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#5E682B]" />
            )}
            <span className="hidden sm:inline">{isMuted || !isPlaying ? 'Sound Off' : 'Playing'}</span>
          </button>

          {/* Stationary Textured Paper Pocket & Diagonal Folds */}
          <motion.div
            animate={
              stage === 'opening'
                ? { scale: 1.04, opacity: 0, transition: { duration: 1.15, delay: 0.25, ease: [0.22, 1, 0.36, 1] } }
                : { scale: 1, opacity: 1 }
            }
            className="relative w-full h-full overflow-hidden"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Left Fold */}
            <div
              style={{
                ...paperTextureStyle,
                clipPath: 'polygon(0% 0%, 50.5% 50.5%, 0% 100%)',
              }}
              className="absolute inset-0 z-10 pointer-events-none"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#2D2618]/[0.05] via-transparent to-[#2D2618]/[0.12]" />
            </div>

            {/* Right Fold */}
            <div
              style={{
                ...paperTextureStyle,
                clipPath: 'polygon(100% 0%, 100% 100%, 49.5% 50.5%)',
              }}
              className="absolute inset-0 z-10 pointer-events-none"
            >
              <div className="absolute inset-0 bg-gradient-to-l from-[#2D2618]/[0.05] via-transparent to-[#2D2618]/[0.14]" />
            </div>

            {/* Bottom Triangular Fold with crisp crease */}
            <div
              style={{
                ...paperTextureStyle,
                clipPath: 'polygon(0% 100%, 50% 48.5%, 100% 100%)',
                filter: 'drop-shadow(0 -8px 18px rgba(64, 52, 34, 0.14))',
              }}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D2618]/[0.10] via-transparent to-white/25" />
            </div>

            {/* Crisp subtle hairline fold seams */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full z-25 pointer-events-none"
            >
              <line x1="0" y1="100" x2="50" y2="48.5" stroke="rgba(90,76,54,0.16)" strokeWidth="0.18" />
              <line x1="100" y1="100" x2="50" y2="48.5" stroke="rgba(90,76,54,0.16)" strokeWidth="0.18" />
            </svg>

            {/* ================= 3D HINGED TOP FLAP ================= */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={
                stage === 'opening'
                  ? {
                      rotateX: 168,
                      transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
                    }
                  : { rotateX: 0 }
              }
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'visible',
              }}
              className="absolute inset-0 z-30 pointer-events-none"
            >
              <div
                style={{
                  ...paperTextureStyle,
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 51.5%)',
                  filter: 'drop-shadow(0 12px 24px rgba(58, 46, 30, 0.22))',
                }}
                className="absolute inset-0"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-[#2D2618]/[0.11]" />
              </div>

              {/* Crisp diagonal crease lines on top flap */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <line x1="0" y1="0" x2="50" y2="51.5" stroke="rgba(82,68,48,0.18)" strokeWidth="0.2" />
                <line x1="100" y1="0" x2="50" y2="51.5" stroke="rgba(82,68,48,0.18)" strokeWidth="0.2" />
              </svg>
            </motion.div>

            {/* ================= EMBOSSED U & I WAX SEAL + PROMPT (CENTER) ================= */}
            <div className="absolute top-[50.5%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col items-center pointer-events-auto">
              <motion.button
                type="button"
                onClick={handleTrigger}
                animate={
                  stage === 'opening'
                    ? {
                        scale: 1.08,
                        y: -18,
                        opacity: 0,
                        transition: { duration: 0.42, ease: 'easeOut' },
                      }
                    : { opacity: 1 }
                }
                className="relative cursor-pointer focus:outline-none rounded-full active:scale-95 hover:scale-[1.03] transition-transform touch-manipulation"
                aria-label="Tap the seal to open invitation"
              >
                {/* Crisp soft shadow circle behind seal (keeps SVG off iOS filter/compositor blur buffer) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[8%] rounded-full shadow-[0_12px_26px_rgba(68,58,40,0.3)]"
                />
                {/* Subtle gentle pulsing ring inviting the tap without scaling the SVG itself */}
                {stage !== 'opening' && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.09, 1], opacity: [0.35, 0, 0.35] }}
                    transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-[6%] rounded-full border border-[#8A7A60]/45"
                  />
                )}
                <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 flex items-center justify-center pointer-events-none">
                  <img
                    src={wedding.theme.envelope?.waxSealImage}
                    alt={`${wedding.couple.title} Wax Seal`}
                    className="w-full h-full object-contain select-none pointer-events-none"
                    draggable={false}
                  />
                </div>
              </motion.button>

              {/* Crisp bold prompt positioned neatly under the seal with breathing room */}
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={
                  stage === 'opening'
                    ? { opacity: 0, transition: { duration: 0.25 } }
                    : { opacity: [0.78, 1, 0.78], transition: { repeat: Infinity, duration: 3.2, ease: 'easeInOut' } }
                }
                className="mt-8 sm:mt-10 text-center font-sans font-bold text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#353022] drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)] whitespace-nowrap pointer-events-none select-none"
              >
                Tap the seal to open
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // ================= CLASSIC 4-PART PULL-BACK ENVELOPE (Other couples untouched) =================
  return (
    <AnimatePresence>
      <motion.div
        key="photoreal-3d-staggered-envelope"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
        className={`fixed inset-0 z-[100] w-screen h-screen overflow-hidden select-none ${
          stage === 'sealed' ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
        }`}
        style={{ perspective: '2200px' }}
        onClick={stage === 'sealed' ? handleTrigger : undefined}
      >
        {/* Audio Pill: Lower-Left on Mobile, Top-Left on Desktop */}
        <button
          onClick={handleAudioToggle}
          className="fixed bottom-6 left-4 sm:bottom-auto sm:top-6 sm:left-8 z-[101] flex items-center gap-2 px-3.5 py-2 sm:py-1.5 rounded-full bg-black/75 hover:bg-black/95 backdrop-blur-md border border-white/20 text-white text-[10px] sm:text-[11px] font-sans tracking-widest uppercase shadow-2xl transition-all active:scale-95 cursor-pointer pointer-events-auto"
          aria-label={isMuted || !isPlaying ? 'Unmute wedding music' : 'Mute wedding music'}
        >
          {isMuted || !isPlaying ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-zinc-400" />
              <span className="opacity-80">Muted &bull; Tap to Play</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-brand-gold animate-pulse" />
              <span className="opacity-95 font-medium">{wedding.audio?.title || 'Wedding Song'} &bull; Tap to Mute</span>
            </>
          )}
        </button>

        {/* Quick Skip Button: Top-Right */}
        <button
          onClick={handleSkip}
          className="fixed top-4 sm:top-6 right-4 sm:right-8 z-[101] flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/20 hover:border-brand-gold/60 text-white text-[10px] sm:text-[11px] font-sans tracking-widest uppercase transition-all duration-200 shadow-xl cursor-pointer pointer-events-auto"
          aria-label="Skip into website"
        >
          <span>Skip</span>
          <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
        </button>

        {/* ================= 4-PART PULL-BACK REVEAL ENVELOPE ================= */}
        <div className="relative w-full h-full overflow-hidden">

          {/* ================= TOP FLAP ================= */}
          <motion.div
            initial={{ y: 0, opacity: 1 }}
            animate={
              stage === 'opening'
                ? {
                    y: '-105%',
                    opacity: 0,
                    transition: {
                      duration: 1.0,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  }
                : { y: 0, opacity: 1 }
            }
            className="absolute inset-0 z-30 cursor-pointer pointer-events-auto flex flex-col items-center pt-[8vh] xs:pt-[9vh] sm:pt-[11vh] md:pt-[12vh]"
            onClick={handleTrigger}
          >
            {/* The clipped paper flap background */}
            <div
              style={{
                ...paperTextureStyle,
                clipPath: 'polygon(-0.5% -0.5%, 100.5% -0.5%, 50% 50.5%)',
              }}
              className="absolute inset-0 pointer-events-none"
            >
              <div className="absolute inset-0 shadow-[0_16px_40px_rgba(0,0,0,0.22)]" />
              <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-white/30 via-transparent to-black/10 pointer-events-none" />
            </div>

            {/* Top Flap Typography */}
            <motion.div
              animate={stage === 'opening' ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="relative z-35 flex flex-col items-center text-center px-4 max-w-full pointer-events-none select-none"
            >
              <p className="text-xs xs:text-sm sm:text-base md:text-lg font-sans tracking-[0.3em] uppercase text-[#7A6B5C] mb-2.5 sm:mb-3.5 font-semibold whitespace-nowrap">
                {wedding.couple.dateTeaser.toUpperCase()}
              </p>

              <h1 className="font-serif text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-[#1C1510] tracking-[0.08em] xs:tracking-[0.1em] sm:tracking-[0.18em] uppercase drop-shadow-sm leading-none whitespace-nowrap">
                {wedding.couple.title.toUpperCase()}
              </h1>
            </motion.div>
          </motion.div>

          {/* ================= RIGHT FLAP ================= */}
          <motion.div
            initial={{ x: 0, opacity: 1 }}
            animate={
              stage === 'opening'
                ? {
                    x: '105%',
                    opacity: 0,
                    transition: {
                      duration: 1.0,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  }
                : { x: 0, opacity: 1 }
            }
            style={{
              ...paperTextureStyle,
              clipPath: 'polygon(100.5% -0.5%, 100.5% 100.5%, 49.5% 50%)',
            }}
            className="absolute inset-0 z-24 pointer-events-none"
          >
            <div className="absolute inset-0 shadow-[inset_14px_0_35px_rgba(0,0,0,0.18)]" />
            <div className="absolute inset-0 bg-gradient-to-l from-black/5 via-transparent to-black/10" />
          </motion.div>

          {/* ================= LEFT FLAP ================= */}
          <motion.div
            initial={{ x: 0, opacity: 1 }}
            animate={
              stage === 'opening'
                ? {
                    x: '-105%',
                    opacity: 0,
                    transition: {
                      duration: 1.0,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  }
                : { x: 0, opacity: 1 }
            }
            style={{
              ...paperTextureStyle,
              clipPath: 'polygon(-0.5% -0.5%, 50.5% 50%, -0.5% 100.5%)',
            }}
            className="absolute inset-0 z-22 pointer-events-none"
          >
            <div className="absolute inset-0 shadow-[inset_-14px_0_35px_rgba(0,0,0,0.18)]" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/5 via-transparent to-black/10" />
          </motion.div>

          {/* ================= BOTTOM FLAP ================= */}
          <motion.div
            initial={{ y: 0, opacity: 1 }}
            animate={
              stage === 'opening'
                ? {
                    y: '105%',
                    opacity: 0,
                    transition: {
                      duration: 1.0,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  }
                : { y: 0, opacity: 1 }
            }
            style={{
              ...paperTextureStyle,
              clipPath: 'polygon(-0.5% 100.5%, 50% 49.5%, 100.5% 100.5%)',
            }}
            className="absolute inset-0 z-20 pointer-events-none"
          >
            <div className="absolute inset-0 shadow-[0_-18px_40px_rgba(0,0,0,0.2)]" />
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/20 via-black/5 to-transparent" />
          </motion.div>

          {/* ================= WAX SEAL & TAP BUTTON ================= */}
          <div className="absolute top-[53%] sm:top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 flex flex-col items-center justify-center pointer-events-auto">

            {/* Photorealistic 3D Wax Seal Button */}
            <motion.button
              type="button"
              onClick={handleTrigger}
              animate={
                stage === 'opening'
                  ? {
                      scale: 1.25,
                      y: -40,
                      rotate: 12,
                      opacity: 0,
                      filter: 'drop-shadow(0 25px 40px rgba(185,28,28,0.95))',
                      transition: { duration: 0.35, ease: 'easeOut' },
                    }
                  : {
                      scale: [1, 1.025, 1],
                      transition: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
                    }
              }
              className="relative z-50 cursor-pointer focus:outline-none rounded-full transition-transform active:scale-95 hover:scale-105 touch-manipulation select-none"
              aria-label="Click to break wax seal and open invitation"
            >
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 flex items-center justify-center pointer-events-none">
                <img
                  src={wedding.theme.envelope?.waxSealImage || "/assets/busonma-bunigom/wax-seal-bb.png"}
                  alt={`${wedding.couple.title} Seal`}
                  className="w-full h-full object-contain filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)] drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)] transition-transform duration-200 select-none pointer-events-none"
                  draggable={false}
                />
              </div>
            </motion.button>

            {/* Sleek, Single-Line "TAP TO UNSEAL" Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={
                stage === 'opening'
                  ? { opacity: 0, y: 20, transition: { duration: 0.2 } }
                  : { opacity: 1, y: 0 }
              }
              transition={{ delay: 0.15 }}
              onClick={handleTrigger}
              className="mt-6 sm:mt-7 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform touch-manipulation"
            >
              <div className="inline-flex items-center justify-center px-8 sm:px-10 py-3 sm:py-3.5 rounded-full bg-[#181310] hover:bg-[#B91C1C] text-white shadow-xl hover:shadow-[0_8px_30px_rgba(185,28,28,0.5)] transition-all duration-300 hover:scale-105 border border-white/20 whitespace-nowrap shrink-0 pointer-events-none">
                <span className="font-sans font-bold text-xs sm:text-sm tracking-[0.22em] uppercase text-white whitespace-nowrap select-none">
                  Tap to Unseal
                </span>
              </div>
            </motion.div>

          </div>

        </div>

      </motion.div>
    </AnimatePresence>
  );
};
