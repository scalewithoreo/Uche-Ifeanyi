import { FC, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';

export const OurStory: FC = () => {
  const { wedding } = useWedding();
  const story = wedding.story;
  const chapters = story.chapters;
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isPolaroidDocked, setIsPolaroidDocked] = useState(false);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const polaroidStageRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveChapterIdx(0);
    setIsPolaroidDocked(false);
  }, [wedding.id]);

  // Mobile: dock active polaroid to story card top-left as user scrolls past the polaroid stage
  useEffect(() => {
    if (!chapters || chapters.length < 2) return;

    const handleScroll = () => {
      if (window.innerWidth >= 768) {
        setIsPolaroidDocked(false);
        return;
      }
      const stage = polaroidStageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      setIsPolaroidDocked((prev) => {
        if (!prev && rect.bottom <= 140) return true;
        if (prev && rect.bottom > 165) return false;
        return prev;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [chapters]);

  // Desktop: switch sticky portrait automatically as reader scrolls between speakers
  useEffect(() => {
    if (!chapters || chapters.length < 2) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-chapter-idx'));
            if (!isNaN(idx)) {
              setActiveChapterIdx(idx);
            }
          }
        });
      },
      {
        rootMargin: '-32% 0px -45% 0px',
        threshold: 0.05,
      }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [chapters]);

  const scrollToChapter = (idx: number) => {
    setActiveChapterIdx(idx);
    const el = chapterRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <span key={lineIdx} className={lineIdx > 0 ? 'block mt-3' : 'block'}>
          {parts.map((part, partIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={partIdx} className="font-bold text-brand-espresso">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return part;
          })}
        </span>
      );
    });
  };

  const activeChapter = chapters && chapters[activeChapterIdx] ? chapters[activeChapterIdx] : null;

  return (
    <section id="our-story" className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 bg-brand-cream relative border-t border-brand-espresso/10">
      <div className={chapters && chapters.length > 0 ? 'max-w-7xl mx-auto' : 'max-w-5xl mx-auto'}>
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="text-xs tracking-[0.3em] uppercase text-brand-goldDark font-semibold font-sans mb-2.5 sm:mb-3"
          >
            {story.subtitle}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-serif text-brand-espresso"
          >
            {story.title}
          </motion.h2>
        </div>

        {/* Dual-Perspective Story (Desktop: Wide Sticky Split | Mobile: Interactive Swipeable Tabs) */}
        {chapters && chapters.length > 0 && activeChapter ? (
          <>
            {/* ================= DESKTOP: Wide Editorial Sticky Split ================= */}
            <div className="hidden md:flex flex-row gap-10 lg:gap-14 items-start relative">
              {/* Sticky Portrait Frame */}
              <div className="w-[36%] lg:w-[33%] sticky top-28 self-start shrink-0">
                <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl relative bg-brand-espresso border border-brand-gold/25">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeChapter.id}
                      src={activeChapter.image}
                      alt={activeChapter.imageAlt}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className={`w-full h-full object-cover ${activeChapter.objectPosition || 'object-top'}`}
                    />
                  </AnimatePresence>

                  {/* Soft Editorial Bottom Vignette & Speaker Badge */}
                  <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 pointer-events-none">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${activeChapter.id}-label`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.4 }}
                      >
                        <span className="text-[10px] font-sans uppercase tracking-[0.26em] text-[#E6C687] font-bold block">
                          {activeChapter.label}
                        </span>
                        <p className="font-serif italic text-3xl text-white leading-tight mt-0.5 drop-shadow">
                          {activeChapter.speaker}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                    <span className="text-[10px] font-mono tracking-widest text-white/75 uppercase">
                      0{activeChapterIdx + 1} / 0{chapters.length}
                    </span>
                  </div>
                </div>

                {/* Clean Perspective Switcher Pills Under Sticky Frame */}
                <div className="mt-4 flex items-center justify-center gap-2">
                  {chapters.map((ch, idx) => {
                    const isActive = idx === activeChapterIdx;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => scrollToChapter(idx)}
                        className={`px-4 py-1.5 rounded-full text-[11px] font-sans font-bold uppercase tracking-[0.18em] transition-all border ${
                          isActive
                            ? 'bg-brand-espresso text-brand-goldLight border-brand-espresso shadow-sm'
                            : 'bg-white/70 text-brand-muted border-brand-sand hover:border-brand-gold/60 hover:text-brand-espresso'
                        }`}
                      >
                        {ch.speaker}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wide Scrolling Speaker Chapters (much less vertical scrolling!) */}
              <div className="flex-1 min-w-0 space-y-12 lg:space-y-16">
                {chapters.map((chapter, chIdx) => {
                  const isActive = chIdx === activeChapterIdx;
                  return (
                    <motion.div
                      key={chapter.id}
                      ref={(el) => { chapterRefs.current[chIdx] = el; }}
                      data-chapter-idx={chIdx}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-80px' }}
                      transition={{ duration: 0.7 }}
                      className={`relative transition-opacity duration-500 ${
                        isActive ? 'opacity-100' : 'opacity-55'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-brand-espresso/12">
                        <span className="inline-block w-8 h-[1.5px] bg-brand-goldDark/70" />
                        <div className="flex items-baseline gap-3">
                          <h3 className="font-serif text-3xl lg:text-[34px] text-brand-espresso leading-tight">
                            {chapter.speaker}
                          </h3>
                          <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-brand-goldDark font-bold">
                            {chapter.label}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4 text-brand-espresso/85 font-sans text-[16px] lg:text-[17px] leading-[1.78] border-l-2 border-brand-gold/30 pl-6">
                        {chapter.paragraphs.map((p, pIdx) => (
                          <p key={pIdx}>{renderFormattedText(p)}</p>
                        ))}
                      </div>
                    </motion.div>
                  );
                })}

                <div className="pt-3 border-t border-brand-espresso/10">
                  <p className="font-serif italic text-2xl sm:text-3xl text-brand-goldDark">
                    {story.signoff}
                  </p>
                </div>
              </div>
            </div>

            {/* ================= MOBILE: Overlapping Polaroid Switcher with Sticky Dock ================= */}
            <LayoutGroup id="mobile-polaroid-story">
              <div
                className="md:hidden"
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                  const delta = endX - touchStartX.current;
                  touchStartX.current = null;
                  if (Math.abs(delta) > 50) {
                    if (delta < 0) {
                      setActiveChapterIdx((prev) => (prev + 1) % chapters.length);
                    } else {
                      setActiveChapterIdx((prev) => (prev - 1 + chapters.length) % chapters.length);
                    }
                  }
                }}
              >
                {/* Fixed-height Polaroid Duo Stage (prevents layout jump when active polaroid docks) */}
                <div ref={polaroidStageRef} className="min-h-[252px] flex flex-col items-center justify-center mb-3">
                  <div className="relative flex items-center justify-center pt-2 pb-4 w-full">
                    {chapters.map((ch, idx) => {
                      const isActive = idx === activeChapterIdx;
                      const isLeft = idx === 0;
                      const restRotate = isLeft ? -7 : 7;
                      const activeRotate = isLeft ? -2 : 2;

                      // When docked, keep an invisible spacer for the active slot so the inactive polaroid doesn't shift
                      if (isActive && isPolaroidDocked) {
                        return (
                          <div
                            key={`${ch.id}-placeholder`}
                            className={`w-[142px] h-[214px] shrink-0 pointer-events-none ${isLeft ? '-mr-5' : '-ml-5'}`}
                            aria-hidden="true"
                          />
                        );
                      }

                      return (
                        <motion.button
                          key={ch.id}
                          layoutId={isActive ? `polaroid-active-${ch.id}` : undefined}
                          type="button"
                          onClick={() => setActiveChapterIdx(idx)}
                          aria-label={`Read ${ch.speaker}'s perspective`}
                          aria-pressed={isActive}
                          initial={false}
                          animate={{
                            scale: isActive ? 1.04 : 0.9,
                            rotate: isActive ? activeRotate : restRotate,
                            y: isActive ? -6 : 8,
                            x: isLeft ? (isActive ? 10 : -4) : isActive ? -10 : 4,
                            opacity: isActive ? 1 : isPolaroidDocked ? 0.25 : 0.78,
                          }}
                          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                          style={{ zIndex: isActive ? 20 : 10 }}
                          className={`group relative w-[142px] bg-white p-2 pb-3 rounded-[4px] border transition-shadow cursor-pointer focus:outline-none ${
                            isLeft ? '-mr-5' : '-ml-5'
                          } ${
                            isActive
                              ? 'border-brand-gold/60 shadow-[0_18px_38px_-12px_rgba(32,38,24,0.38)]'
                              : 'border-brand-sand/80 shadow-[0_10px_24px_-12px_rgba(32,38,24,0.25)]'
                          }`}
                        >
                          <div className="aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-brand-espresso relative">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={ch.image}
                              alt={ch.imageAlt}
                              className={`w-full h-full object-cover transition-all duration-500 ${
                                ch.objectPosition || 'object-top'
                              } ${isActive ? 'grayscale-0 brightness-100' : 'grayscale-[40%] brightness-95'}`}
                            />
                          </div>
                          <div className="pt-2 flex items-center justify-center gap-1.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                isActive ? 'bg-brand-goldDark' : 'bg-brand-sand'
                              }`}
                            />
                            <span
                              className={`font-serif italic text-[17px] leading-none transition-colors ${
                                isActive ? 'text-brand-espresso' : 'text-brand-muted'
                              }`}
                            >
                              {ch.speaker}
                            </span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  <p
                    className={`text-center text-[10px] font-sans uppercase tracking-[0.22em] text-brand-muted transition-opacity duration-300 ${
                      isPolaroidDocked ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    Tap a photo or swipe &harr;
                  </p>
                </div>

                {/* Compact Editorial Story Card (no overflow-hidden so inner header stays sticky) */}
                <div className="bg-white/90 rounded-3xl border border-brand-sand/70 shadow-lg px-5 pb-5 sm:px-6 sm:pb-6">
                  {/* Sticky Speaker Header: Active Polaroid shrinks & docks top-left here */}
                  <div
                    className={`sticky top-[70px] z-30 -mx-5 sm:-mx-6 px-5 sm:px-6 pt-4 pb-3.5 mb-3 rounded-t-3xl flex items-center justify-between gap-3 border-b transition-all duration-300 ${
                      isPolaroidDocked
                        ? 'bg-white/95 backdrop-blur-md border-brand-gold/25 shadow-[0_10px_24px_-14px_rgba(32,38,24,0.28)]'
                        : 'bg-white/90 border-brand-espresso/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isPolaroidDocked && (
                        <motion.button
                          layoutId={`polaroid-active-${activeChapter.id}`}
                          type="button"
                          onClick={() => setActiveChapterIdx((prev) => (prev + 1) % chapters.length)}
                          aria-label={`Switch to ${chapters[(activeChapterIdx + 1) % chapters.length]?.speaker}'s perspective`}
                          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                          className="shrink-0 w-[44px] bg-white p-[3px] pb-[6px] rounded-[3px] border border-brand-gold/60 shadow-[0_8px_18px_-6px_rgba(32,38,24,0.35)] -rotate-2 active:scale-95 transition-transform focus:outline-none"
                        >
                          <div className="aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-brand-espresso">
                            <img
                              src={activeChapter.image}
                              alt={activeChapter.imageAlt}
                              className={`w-full h-full object-cover ${activeChapter.objectPosition || 'object-top'}`}
                            />
                          </div>
                        </motion.button>
                      )}

                      <div className="min-w-0">
                        <span className="text-[10px] font-sans uppercase tracking-[0.24em] text-brand-goldDark font-bold block leading-tight">
                          {activeChapter.label}
                        </span>
                        <h3 className="font-serif italic text-[28px] text-brand-espresso leading-tight">
                          {activeChapter.speaker}
                        </h3>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] font-mono tracking-widest text-brand-muted uppercase">
                        0{activeChapterIdx + 1} / 0{chapters.length}
                      </span>
                      {isPolaroidDocked && (
                        <button
                          type="button"
                          onClick={() => setActiveChapterIdx((prev) => (prev + 1) % chapters.length)}
                          className="text-[9px] font-sans font-bold uppercase tracking-[0.16em] text-brand-goldDark hover:text-brand-espresso underline underline-offset-2"
                        >
                          Next: {chapters[(activeChapterIdx + 1) % chapters.length]?.speaker}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Readable Story Body */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeChapter.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-3.5 text-brand-espresso/85 font-sans text-[15px] leading-[1.72] pt-1"
                    >
                      {activeChapter.paragraphs.map((p, pIdx) => (
                        <p key={pIdx}>{renderFormattedText(p)}</p>
                      ))}

                      {/* Switch to Other Perspective Button */}
                      <div className="pt-4 mt-4 border-t border-brand-sand/60 flex items-center justify-between gap-2">
                        <span className="font-serif italic text-lg text-brand-goldDark">
                          {activeChapterIdx === chapters.length - 1 ? story.signoff : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveChapterIdx((prev) => (prev + 1) % chapters.length)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-espresso text-brand-goldLight text-[10px] font-sans font-bold uppercase tracking-[0.16em] shrink-0 active:scale-95 transition-transform"
                        >
                          {activeChapterIdx === 0 ? (
                            <>
                              <span>Read {chapters[1]?.speaker}&rsquo;s Side</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              <ArrowLeft className="w-3.5 h-3.5" />
                              <span>Back to {chapters[0]?.speaker}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </LayoutGroup>
          </>
        ) : (
          /* Classic Single-Photo Story Layout (Other couples untouched) */
          <div className="flex flex-col md:flex-row gap-12 lg:gap-20 items-start relative">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="w-full md:w-1/2 md:sticky md:top-28 self-start"
            >
              <div className="aspect-[4/5] sm:aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl relative bg-brand-espresso border border-brand-gold/20">
                <img
                  loading="lazy"
                  decoding="async"
                  src={story.image}
                  alt={story.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
              className="w-full md:w-1/2 space-y-6 text-brand-espresso/80 font-sans text-base sm:text-lg leading-relaxed relative"
            >
              <div className="absolute -left-6 -top-6 text-brand-gold/20 font-serif text-9xl pointer-events-none hidden md:block">
                "
              </div>
              {story.paragraphs.map((p, idx) => (
                <div key={idx} className="relative z-10">
                  {renderFormattedText(p)}
                </div>
              ))}
              <div className="pt-8 relative z-10">
                <p className="font-serif italic text-2xl text-brand-goldDark">{story.signoff}</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
};
