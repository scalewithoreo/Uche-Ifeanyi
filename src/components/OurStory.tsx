import { FC, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWedding } from '../context/WeddingContext';

export const OurStory: FC = () => {
  const { wedding } = useWedding();
  const story = wedding.story;
  const chapters = story.chapters;
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    setActiveChapterIdx(0);
  }, [wedding.id]);

  // Switch sticky portrait automatically as reader scrolls between speakers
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
    <section id="our-story" className="py-20 sm:py-32 px-4 sm:px-6 bg-brand-cream relative border-t border-brand-espresso/10">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="text-xs tracking-[0.3em] uppercase text-brand-goldDark font-semibold font-sans mb-3 sm:mb-4"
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

        {/* Dual-Perspective Scroll-Synced Story (when chapters exist) */}
        {chapters && chapters.length > 0 && activeChapter ? (
          <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-start relative">
            {/* Sticky Portrait Frame — Desktop */}
            <div className="hidden md:block w-full md:w-[44%] md:sticky md:top-28 self-start">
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

            {/* Scrolling Speaker Chapters */}
            <div className="w-full md:w-[56%] space-y-16 sm:space-y-24">
              {chapters.map((chapter, chIdx) => {
                const isActive = chIdx === activeChapterIdx;
                return (
                  <motion.div
                    key={chapter.id}
                    ref={(el) => { chapterRefs.current[chIdx] = el; }}
                    data-chapter-idx={chIdx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.7 }}
                    className={`relative transition-opacity duration-500 ${
                      isActive ? 'md:opacity-100' : 'md:opacity-50'
                    }`}
                  >
                    {/* Mobile Portrait Header Card */}
                    <div className="md:hidden mb-6 aspect-[4/5] rounded-3xl overflow-hidden shadow-lg relative bg-brand-espresso border border-brand-gold/25">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={chapter.image}
                        alt={chapter.imageAlt}
                        className={`w-full h-full object-cover ${chapter.objectPosition || 'object-top'}`}
                      />
                      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
                      <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
                        <span className="text-[10px] font-sans uppercase tracking-[0.26em] text-[#E6C687] font-bold block">
                          {chapter.label}
                        </span>
                        <p className="font-serif italic text-3xl text-white leading-tight drop-shadow">
                          {chapter.speaker}
                        </p>
                      </div>
                    </div>

                    {/* Desktop Chapter Heading */}
                    <div className="hidden md:flex items-center gap-3 mb-6 pb-3 border-b border-brand-espresso/12">
                      <span className="inline-block w-8 h-[1.5px] bg-brand-goldDark/70" />
                      <div>
                        <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-brand-goldDark font-bold block">
                          {chapter.label}
                        </span>
                        <h3 className="font-serif text-3xl text-brand-espresso leading-tight">
                          {chapter.speaker}
                        </h3>
                      </div>
                    </div>

                    {/* Chapter Paragraphs */}
                    <div className="space-y-5 text-brand-espresso/85 font-sans text-base sm:text-[17px] leading-[1.85] border-l-2 border-brand-gold/30 pl-5 sm:pl-6">
                      {chapter.paragraphs.map((p, pIdx) => (
                        <p key={pIdx}>{renderFormattedText(p)}</p>
                      ))}
                    </div>
                  </motion.div>
                );
              })}

              {/* Sign-Off */}
              <div className="pt-2 border-t border-brand-espresso/10">
                <p className="font-serif italic text-2xl sm:text-3xl text-brand-goldDark">
                  {story.signoff}
                </p>
              </div>
            </div>
          </div>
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
