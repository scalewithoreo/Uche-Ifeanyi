import { FC, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue } from 'framer-motion';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';

export const OurStory: FC = () => {
  const { wedding } = useWedding();
  const story = wedding.story;
  const chapters = story.chapters;
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isPolaroidDocked, setIsPolaroidDocked] = useState(false);
  const [isFloatingActive, setIsFloatingActive] = useState(false);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const polaroidStageRef = useRef<HTMLDivElement | null>(null);
  const activeAnchorRef = useRef<HTMLButtonElement | null>(null);
  const storyCardRef = useRef<HTMLDivElement | null>(null);
  const dockHeaderRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  // Continuous scroll-scrubbed motion values for the mobile floating Polaroid (60fps, zero React re-renders)
  const floatX = useMotionValue(0);
  const floatY = useMotionValue(0);
  const floatScale = useMotionValue(1);
  const floatRotate = useMotionValue(0);
  const floatOpacity = useMotionValue(0);
  const headerPadLeft = useMotionValue(0);
  const inactiveOpacity = useMotionValue(0.78);
  const captionOpacity = useMotionValue(1);
  const readBarScaleX = useMotionValue(0);

  useEffect(() => {
    setActiveChapterIdx(0);
    setIsPolaroidDocked(false);
    setIsFloatingActive(false);
  }, [wedding.id]);

  // Mobile: continuous scroll-scrubbed flight from overlapping Polaroid duo -> sticky card top-left
  useEffect(() => {
    if (!chapters || chapters.length < 2) return;

    let rafId = 0;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

    const update = () => {
      rafId = 0;
      if (window.innerWidth >= 768) {
        setIsFloatingActive(false);
        setIsPolaroidDocked(false);
        floatOpacity.set(0);
        return;
      }

      const stage = polaroidStageRef.current;
      const anchor = activeAnchorRef.current;
      const card = storyCardRef.current;
      const header = dockHeaderRef.current;
      if (!stage || !anchor || !card || !header) return;

      const stageRect = stage.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const anchorRect = anchor.getBoundingClientRect();
      const headerHeight = header.offsetHeight || 72;

      // Hide floating polaroid cleanly if story card is off-screen
      if (cardRect.bottom <= 68 || stageRect.top >= window.innerHeight + 100) {
        setIsFloatingActive(false);
        setIsPolaroidDocked(false);
        floatOpacity.set(0);
        readBarScaleX.set(0);
        return;
      }

      // Generous 340px scroll travel for slow, graceful, interactive docking & returning
      const travelStartTop = 250;
      const travelEndTop = -90;
      const rawProgress = clamp(
        (travelStartTop - stageRect.top) / (travelStartTop - travelEndTop),
        0,
        1
      );
      const p = easeInOutCubic(rawProgress);

      // Slow reading progress while scrolling down through the story card after docking
      const stickyTopY = 74;
      const readTotal = Math.max(1, cardRect.height - headerHeight - 160);
      const r = rawProgress >= 0.99
        ? clamp((stickyTopY - cardRect.top) / readTotal, 0, 1)
        : 0;

      // Subtle slow left-to-right drift while actively reading (0px -> 14px)
      const activeDriftX = r * 14;

      // Start geometry = exact unscaled center/top-left of the active Polaroid in the stage
      const baseWidth = 142;
      const baseHeight = anchor.offsetHeight || 214;
      const targetScale = 0.31; // 142 * 0.31 ≈ 44px wide mini Polaroid
      const scaledTargetWidth = baseWidth * targetScale;
      const scaledTargetHeight = baseHeight * targetScale;

      const startCenterX = anchorRect.left + anchorRect.width / 2;
      const startCenterY = anchorRect.top + anchorRect.height / 2;

      // End geometry = docked neatly at top-left of the sticky Story Card header (and rides out with card bottom)
      const dockSlotLeft = cardRect.left + 16 + activeDriftX;
      const rawDockTop = stickyTopY + (headerHeight - scaledTargetHeight) / 2;
      const maxDockTop = cardRect.bottom - headerHeight + (headerHeight - scaledTargetHeight) / 2;
      const dockTop = Math.min(rawDockTop, maxDockTop);

      const endCenterX = dockSlotLeft + scaledTargetWidth / 2;
      const endCenterY = dockTop + scaledTargetHeight / 2;

      // Interpolated center position, scale & gentle arc rotation
      const currentCenterX = startCenterX + (endCenterX - startCenterX) * p;
      const currentCenterY = startCenterY + (endCenterY - startCenterY) * p;
      const startRotate = activeChapterIdx === 0 ? -2 : 2;
      const endRotate = -2 + Math.sin(r * Math.PI) * 3; // tiny alive tilt while reading
      const currentRotate = startRotate + (endRotate - startRotate) * p;
      const currentScale = (1.04) + (targetScale - 1.04) * p;

      floatX.set(currentCenterX - baseWidth / 2);
      floatY.set(currentCenterY - baseHeight / 2);
      floatScale.set(currentScale);
      floatRotate.set(currentRotate);
      readBarScaleX.set(r);

      // Gently open left padding inside sticky header as the mini Polaroid floats in
      headerPadLeft.set(p * 68);
      inactiveOpacity.set(0.78 - p * 0.56);
      captionOpacity.set(clamp(1 - rawProgress * 2.2, 0, 1));

      const shouldFloat = rawProgress > 0.005;
      setIsFloatingActive(shouldFloat);
      floatOpacity.set(shouldFloat ? 1 : 0);
      setIsPolaroidDocked(rawProgress >= 0.85);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    chapters,
    activeChapterIdx,
    floatX,
    floatY,
    floatScale,
    floatRotate,
    floatOpacity,
    headerPadLeft,
    inactiveOpacity,
    captionOpacity,
    readBarScaleX,
  ]);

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

  // Mobile: switch perspective and smoothly scroll back to the top of the Our Story section
  const switchMobileChapter = (idx: number, shouldScrollTop = false) => {
    setActiveChapterIdx(idx);
    if (!shouldScrollTop) return;

    const section = document.getElementById('our-story');
    if (section) {
      const targetTop = Math.max(0, section.getBoundingClientRect().top + window.scrollY - 64);
      if ((window as any).lenis?.scrollTo) {
        (window as any).lenis.scrollTo(targetTop, { duration: 0.9 });
      } else {
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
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

            {/* ================= MOBILE: Scroll-Scrubbed Floating Polaroid Switcher ================= */}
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
              {/* Fixed-height Polaroid Duo Stage (anchors exact flight start position, zero layout shift) */}
              <div ref={polaroidStageRef} className="min-h-[252px] flex flex-col items-center justify-center mb-3">
                <div className="relative flex items-center justify-center pt-2 pb-4 w-full">
                  {chapters.map((ch, idx) => {
                    const isActive = idx === activeChapterIdx;
                    const isLeft = idx === 0;
                    const restRotate = isLeft ? -7 : 7;
                    const activeRotate = isLeft ? -2 : 2;

                    return (
                      <motion.button
                        key={ch.id}
                        ref={isActive ? activeAnchorRef : undefined}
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
                        }}
                        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                        style={{
                          zIndex: isActive ? 20 : 10,
                          opacity: isActive ? (isFloatingActive ? 0 : 1) : undefined,
                        }}
                        className={`group relative w-[142px] bg-white p-2 pb-3 rounded-[4px] border transition-shadow cursor-pointer focus:outline-none ${
                          isLeft ? '-mr-5' : '-ml-5'
                        } ${
                          isActive
                            ? 'border-brand-gold/60 shadow-[0_18px_38px_-12px_rgba(32,38,24,0.38)]'
                            : 'border-brand-sand/80 shadow-[0_10px_24px_-12px_rgba(32,38,24,0.25)]'
                        }`}
                      >
                        <motion.div
                          style={!isActive ? { opacity: inactiveOpacity } : undefined}
                          className="w-full"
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
                        </motion.div>
                      </motion.button>
                    );
                  })}
                </div>

                <motion.p
                  style={{ opacity: captionOpacity }}
                  className="text-center text-[10px] font-sans uppercase tracking-[0.22em] text-brand-muted"
                >
                  Tap a photo or swipe &harr;
                </motion.p>
              </div>

              {/* Single Continuous Scroll-Scrubbed Floating Polaroid */}
              <motion.button
                type="button"
                onClick={() => {
                  if (isPolaroidDocked) {
                    setActiveChapterIdx((prev) => (prev + 1) % chapters.length);
                  }
                }}
                aria-label={
                  isPolaroidDocked
                    ? `Switch to ${chapters[(activeChapterIdx + 1) % chapters.length]?.speaker}'s perspective`
                    : `${activeChapter.speaker}'s portrait`
                }
                style={{
                  x: floatX,
                  y: floatY,
                  scale: floatScale,
                  rotate: floatRotate,
                  opacity: floatOpacity,
                  transformOrigin: 'center center',
                  pointerEvents: isFloatingActive ? 'auto' : 'none',
                }}
                className="fixed top-0 left-0 z-[36] w-[142px] bg-white p-2 pb-3 rounded-[4px] border border-brand-gold/65 shadow-[0_18px_38px_-10px_rgba(32,38,24,0.38)] will-change-transform focus:outline-none touch-manipulation"
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-brand-espresso relative">
                  <img
                    src={activeChapter.image}
                    alt={activeChapter.imageAlt}
                    className={`w-full h-full object-cover ${activeChapter.objectPosition || 'object-top'}`}
                  />
                </div>
                <div className="pt-2 flex items-center justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-goldDark" />
                  <span className="font-serif italic text-[17px] leading-none text-brand-espresso">
                    {activeChapter.speaker}
                  </span>
                </div>
              </motion.button>

              {/* Compact Editorial Story Card (no overflow-hidden so inner header stays sticky) */}
              <div
                ref={storyCardRef}
                className="bg-white/90 rounded-3xl border border-brand-sand/70 shadow-lg px-5 pb-5 sm:px-6 sm:pb-6"
              >
                {/* Sticky Speaker Header */}
                <div
                  ref={dockHeaderRef}
                  className={`sticky top-[70px] z-30 -mx-5 sm:-mx-6 px-5 sm:px-6 pt-4 pb-3.5 mb-3 rounded-t-3xl flex items-center justify-between gap-3 border-b transition-colors duration-300 ${
                    isPolaroidDocked
                      ? 'bg-white/95 backdrop-blur-md border-brand-gold/25 shadow-[0_10px_24px_-14px_rgba(32,38,24,0.28)]'
                      : 'bg-white/90 border-brand-espresso/10'
                  }`}
                >
                  <motion.div
                    style={{ paddingLeft: headerPadLeft }}
                    className="min-w-0 will-change-[padding-left]"
                  >
                    <span className="text-[10px] font-sans uppercase tracking-[0.24em] text-brand-goldDark font-bold block leading-tight">
                      {activeChapter.label}
                    </span>
                    <h3 className="font-serif italic text-[28px] text-brand-espresso leading-tight">
                      {activeChapter.speaker}
                    </h3>
                  </motion.div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] font-mono tracking-widest text-brand-muted uppercase">
                      0{activeChapterIdx + 1} / 0{chapters.length}
                    </span>
                    {isPolaroidDocked && (
                      <button
                        type="button"
                        onClick={() => switchMobileChapter((activeChapterIdx + 1) % chapters.length, true)}
                        className="text-[9px] font-sans font-bold uppercase tracking-[0.16em] text-brand-goldDark hover:text-brand-espresso underline underline-offset-2"
                      >
                        Next: {chapters[(activeChapterIdx + 1) % chapters.length]?.speaker}
                      </button>
                    )}
                  </div>

                  {/* Whisper-thin reading progress hairline along bottom of sticky header */}
                  <motion.div
                    ref={progressBarRef}
                    style={{ scaleX: readBarScaleX, transformOrigin: '0% 50%' }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-brand-goldDark via-brand-gold to-brand-goldLight pointer-events-none"
                  />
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
                    <div className="pt-4 mt-4 border-t border-brand-sand/60 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => switchMobileChapter((activeChapterIdx + 1) % chapters.length, true)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-espresso text-brand-goldLight text-[10px] font-sans font-bold uppercase tracking-[0.16em] shrink-0 active:scale-95 transition-transform"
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

              {/* Signoff cleanly below the mobile story card */}
              <div className="mt-7 text-center">
                <p className="font-serif italic text-2xl text-brand-goldDark">
                  {story.signoff}
                </p>
              </div>
            </div>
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
