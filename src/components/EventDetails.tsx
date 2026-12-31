import { useState, FC } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ExternalLink, CalendarPlus, ChevronDown, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getGoogleCalendarUrl, getOutlookCalendarUrl, downloadIcsFile } from '../utils/calendar';
import { useWedding } from '../context/WeddingContext';

interface EventDetailsProps {
  onNotify: (title: string, message?: string) => void;
}

export const EventDetails: FC<EventDetailsProps> = ({ onNotify }) => {
  const { wedding, isReceptionOnly, isCeremonyOnly } = useWedding();
  const isSingleView = isReceptionOnly || isCeremonyOnly;
  const [activeCalendar, setActiveCalendar] = useState<'church' | 'reception' | 'unified' | null>(null);

  const hasSeparateCalendars = !isSingleView && Boolean(
    wedding.event.church.calendar &&
    wedding.event.reception.calendar &&
    wedding.event.church.venueName !== wedding.event.reception.venueName
  );

  const churchCalendarData = wedding.event.church.calendar
    ? {
        title: wedding.event.church.calendar.title,
        description: wedding.event.church.calendar.description,
        location: wedding.event.church.calendar.location,
        startDate: wedding.event.church.calendar.startDate,
        endDate: wedding.event.church.calendar.endDate,
        downloadFilename: wedding.event.church.calendar.downloadFilename || `${wedding.slug}-solemnization.ics`,
      }
    : null;

  const receptionCalendarData = wedding.event.reception.calendar
    ? {
        title: wedding.event.reception.calendar.title,
        description: wedding.event.reception.calendar.description,
        location: wedding.event.reception.calendar.location,
        startDate: wedding.event.reception.calendar.startDate,
        endDate: wedding.event.reception.calendar.endDate,
        downloadFilename: wedding.event.reception.calendar.downloadFilename || `${wedding.slug}-reception.ics`,
      }
    : null;

  const unifiedCalendarData = {
    title: wedding.event.calendar.title,
    description: wedding.event.calendar.description,
    location: wedding.event.calendar.location,
    startDate: wedding.event.calendar.startDate,
    endDate: wedding.event.calendar.endDate,
    downloadFilename: `${wedding.slug}-wedding.ics`,
  };

  const handleDownloadSpecificIcs = (
    data: {
      title: string;
      description: string;
      location: string;
      startDate: string;
      endDate: string;
      downloadFilename?: string;
    },
    eventLabel: string
  ) => {
    downloadIcsFile(data);
    setActiveCalendar(null);
    onNotify('Calendar File Downloaded', `Open the downloaded .ics file to add ${eventLabel} to Apple Calendar or Outlook.`);
  };

  return (
    <section id="details" className="py-24 sm:py-32 px-4 sm:px-6 bg-brand-ivory relative">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs uppercase tracking-[0.3em] font-sans font-semibold text-brand-goldDark mb-3"
          >
            Save The Date
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-serif text-4xl sm:text-6xl text-brand-espresso font-normal"
          >
            {wedding.event.saveTheDateHeading || (wedding.event.displayDate.includes('&') ? 'These Days' : 'This Day')}
          </motion.h2>
          {/* Date Reveal with Theater Curtain & Confetti */}
          <div className="mt-6 relative inline-block">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.8, delay: 0.2 }}
              onViewportEnter={() => {
                setTimeout(() => {
                  confetti({
                    particleCount: 65,
                    spread: 80,
                    origin: { y: 0.45 },
                    colors: wedding.event.confettiColors || ['#c5a880', '#faf8f2', '#141210'],
                    disableForReducedMotion: true
                  });
                }, 700);
              }}
              className="relative overflow-hidden px-6 sm:px-10 py-3 sm:py-4 rounded-2xl bg-white/70 shadow-md border border-brand-gold/30"
            >
              {/* Left Curtain */}
              <motion.div
                initial={{ width: '50%' }}
                whileInView={{ width: '0%' }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 1.1, delay: 0.4, ease: [0.77, 0, 0.175, 1] }}
                className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-brand-espresso via-brand-espresso to-brand-gold/90 z-20 shadow-2xl flex items-center justify-end overflow-hidden"
              >
                <div className="w-1.5 h-full bg-brand-primary shadow-[0_0_12px_var(--brand-primary)]" />
              </motion.div>

              {/* Right Curtain */}
              <motion.div
                initial={{ width: '50%' }}
                whileInView={{ width: '0%' }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 1.1, delay: 0.4, ease: [0.77, 0, 0.175, 1] }}
                className="absolute top-0 bottom-0 right-0 bg-gradient-to-l from-brand-espresso via-brand-espresso to-brand-gold/90 z-20 shadow-2xl flex items-center justify-start overflow-hidden"
              >
                <div className="w-1.5 h-full bg-brand-primary shadow-[0_0_12px_var(--brand-primary)]" />
              </motion.div>

              {/* Revealed Date Text */}
              <span className="font-serif italic text-2xl sm:text-4xl md:text-5xl text-brand-goldDark select-none block">
                {wedding.event.displayDate}
              </span>
            </motion.div>
          </div>
        </div>

        {/* 2-Column Grid: Schedule cards & Venue Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Events Left Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="bg-brand-espresso rounded-3xl p-8 sm:p-12 shadow-2xl text-center flex flex-col justify-center h-full items-center border border-white/10 relative overflow-hidden">
              {/* Background Image Layer - 100% Vibrant Full Color */}
              <div className="absolute inset-0 z-0">
                <img 
                  loading="lazy" 
                  decoding="async" 
                  src={wedding.event.saveTheDateImage || '/assets/busonma-bunigom/gallery-3.jpg'} 
                  alt={wedding.couple.title} 
                  className="w-full h-full object-cover object-center opacity-75" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/75 pointer-events-none" />
              </div>
              
              <div className="relative z-10 flex flex-col items-center w-full">
                <CalendarPlus className="w-10 h-10 text-brand-gold mb-5 drop-shadow-lg" />
                <h3 className="font-serif text-3xl sm:text-4xl text-white drop-shadow-md mb-3">Save the Date</h3>
                <p className="text-brand-cream/90 font-sans text-[17px] mb-8 max-w-md leading-relaxed font-normal drop-shadow-sm">
                   We are so excited to celebrate our special day with you. Add the wedding to your calendar to stay updated!
                </p>
                {/* Add to Calendar Action */}
                {hasSeparateCalendars && churchCalendarData && receptionCalendarData ? (
                  <div className="w-full max-w-sm flex flex-col gap-3">
                    {/* Event 1 Calendar Button */}
                    <div className="relative w-full text-left">
                      <button
                        onClick={() => setActiveCalendar(activeCalendar === 'church' ? null : 'church')}
                        className="w-full py-3 px-5 rounded-2xl bg-brand-espresso/90 hover:bg-brand-charcoal text-brand-cream flex items-center justify-between transition-all duration-300 shadow-md border border-brand-gold/30 hover:border-brand-gold"
                      >
                        <div className="flex items-center gap-3 text-left">
                          <CalendarPlus className="w-5 h-5 text-brand-gold shrink-0" />
                          <div>
                            <span className="block text-[11px] uppercase tracking-wider text-brand-gold font-semibold">
                              {wedding.event.church.name}
                            </span>
                            <span className="block text-sm font-sans text-brand-cream">
                              {wedding.event.church.date || 'Thursday, Jan 7, 2027'}
                            </span>
                          </div>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-brand-sand transition-transform duration-300 ${activeCalendar === 'church' ? 'rotate-180' : ''}`} />
                      </button>

                      {activeCalendar === 'church' && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl p-3 shadow-2xl z-30 flex flex-col gap-1 animate-fade-in border border-brand-sand/20">
                          <a
                            href={getGoogleCalendarUrl(churchCalendarData)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setActiveCalendar(null)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-brand-cream text-brand-espresso text-sm font-sans transition-colors"
                          >
                            <span>Google Calendar ({wedding.event.church.date ? wedding.event.church.date.split(',')[0] : 'Jan 7'})</span>
                            <ExternalLink className="w-4 h-4 text-brand-muted" />
                          </a>
                          <a
                            href={getOutlookCalendarUrl(churchCalendarData)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setActiveCalendar(null)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-brand-cream text-brand-espresso text-sm font-sans transition-colors"
                          >
                            <span>Outlook Calendar ({wedding.event.church.date ? wedding.event.church.date.split(',')[0] : 'Jan 7'})</span>
                            <ExternalLink className="w-4 h-4 text-brand-muted" />
                          </a>
                          <button
                            onClick={() => handleDownloadSpecificIcs(churchCalendarData, wedding.event.church.name)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-brand-cream text-brand-espresso text-sm font-sans transition-colors text-left"
                          >
                            <span>Apple Calendar / iCal (.ics)</span>
                            <Check className="w-4 h-4 text-brand-gold" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Event 2 Calendar Button */}
                    <div className="relative w-full text-left">
                      <button
                        onClick={() => setActiveCalendar(activeCalendar === 'reception' ? null : 'reception')}
                        className="w-full py-3 px-5 rounded-2xl bg-brand-espresso/90 hover:bg-brand-charcoal text-brand-cream flex items-center justify-between transition-all duration-300 shadow-md border border-brand-gold/30 hover:border-brand-gold"
                      >
                        <div className="flex items-center gap-3 text-left">
                          <CalendarPlus className="w-5 h-5 text-brand-gold shrink-0" />
                          <div>
                            <span className="block text-[11px] uppercase tracking-wider text-brand-gold font-semibold">
                              {wedding.event.reception.name}
                            </span>
                            <span className="block text-sm font-sans text-brand-cream">
                              {wedding.event.reception.date || 'Saturday, Jan 9, 2027'}
                            </span>
                          </div>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-brand-sand transition-transform duration-300 ${activeCalendar === 'reception' ? 'rotate-180' : ''}`} />
                      </button>

                      {activeCalendar === 'reception' && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl p-3 shadow-2xl z-30 flex flex-col gap-1 animate-fade-in border border-brand-sand/20">
                          <a
                            href={getGoogleCalendarUrl(receptionCalendarData)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setActiveCalendar(null)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-brand-cream text-brand-espresso text-sm font-sans transition-colors"
                          >
                            <span>Google Calendar ({wedding.event.reception.date ? wedding.event.reception.date.split(',')[0] : 'Jan 9'})</span>
                            <ExternalLink className="w-4 h-4 text-brand-muted" />
                          </a>
                          <a
                            href={getOutlookCalendarUrl(receptionCalendarData)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setActiveCalendar(null)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-brand-cream text-brand-espresso text-sm font-sans transition-colors"
                          >
                            <span>Outlook Calendar ({wedding.event.reception.date ? wedding.event.reception.date.split(',')[0] : 'Jan 9'})</span>
                            <ExternalLink className="w-4 h-4 text-brand-muted" />
                          </a>
                          <button
                            onClick={() => handleDownloadSpecificIcs(receptionCalendarData, wedding.event.reception.name)}
                            className="flex items-center justify-between p-2.5 rounded-xl hover:bg-brand-cream text-brand-espresso text-sm font-sans transition-colors text-left"
                          >
                            <span>Apple Calendar / iCal (.ics)</span>
                            <Check className="w-4 h-4 text-brand-gold" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full max-w-sm text-left">
                    <button
                      onClick={() => setActiveCalendar(activeCalendar === 'unified' ? null : 'unified')}
                      className="w-full py-4 px-6 rounded-2xl bg-brand-espresso hover:bg-brand-charcoal text-brand-cream flex items-center justify-between transition-all duration-300 shadow-md"
                    >
                      <span className="flex items-center gap-3 font-sans text-[17px] tracking-wider uppercase font-medium">
                        <CalendarPlus className="w-5 h-5 text-brand-gold" />
                        Add Wedding to Calendar
                      </span>
                      <ChevronDown className={`w-5 h-5 text-brand-sand transition-transform duration-300 ${activeCalendar === 'unified' ? 'rotate-180' : ''}`} />
                    </button>

                    {activeCalendar === 'unified' && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl p-3 shadow-2xl z-20 flex flex-col gap-1 animate-fade-in">
                        <a
                          href={getGoogleCalendarUrl(unifiedCalendarData)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setActiveCalendar(null)}
                          className="flex items-center justify-between p-3 rounded-xl hover:bg-brand-cream text-brand-espresso text-[17px] font-sans transition-colors"
                        >
                          <span>Google Calendar</span>
                          <ExternalLink className="w-4 h-4 text-brand-muted" />
                        </a>
                        <a
                          href={getOutlookCalendarUrl(unifiedCalendarData)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setActiveCalendar(null)}
                          className="flex items-center justify-between p-3 rounded-xl hover:bg-brand-cream text-brand-espresso text-[17px] font-sans transition-colors"
                        >
                          <span>Outlook Calendar</span>
                          <ExternalLink className="w-4 h-4 text-brand-muted" />
                        </a>
                        <button
                          onClick={() => handleDownloadSpecificIcs(unifiedCalendarData, 'Wedding')}
                          className="flex items-center justify-between p-3 rounded-xl hover:bg-brand-cream text-brand-espresso text-[17px] font-sans transition-colors text-left"
                        >
                          <span>Apple Calendar / iCal (.ics)</span>
                          <Check className="w-4 h-4 text-brand-gold" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Location / Venue Right Column (5 cols) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 bg-brand-espresso text-brand-cream rounded-3xl p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden shadow-2xl"
          >
            {/* Background Image Layer */}
            <div className="absolute inset-0 z-0">
              <img 
                loading="lazy" 
                decoding="async" 
                src={wedding.event.venueImage || (isSingleView ? '/assets/miracle-malvin/reception-venue.jpg' : '/assets/celebr8-center.jpg')} 
                alt={isSingleView ? wedding.event.reception.venueName : wedding.event.church.venueName} 
                className="w-full h-full object-cover opacity-50 mix-blend-luminosity hover:scale-105 transition-transform duration-700" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-brand-espresso/80 to-black/55" />
            </div>

            {/* Background texture watermark */}
            <div className="absolute -bottom-10 -right-10 w-64 h-64 rounded-full bg-brand-gold/5 blur-3xl pointer-events-none z-0" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 text-[#E6C687] text-[11px] uppercase tracking-[0.26em] font-sans font-bold mb-2 drop-shadow-sm">
                <MapPin className="w-3.5 h-3.5 text-[#E6C687]" />
                <span>Venue &amp; Location</span>
              </div>

              {isSingleView ? (
                /* Wedding Reception Only (Exclusive Reception View) */
                <div className="space-y-4 mt-4">
                  <div className="rounded-2xl bg-white/[0.07] border border-[#E6C687]/25 p-5 backdrop-blur-sm">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-brand-cream/80 font-sans font-semibold">
                        {wedding.event.reception.name}
                      </span>
                      {wedding.event.reception.time && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E6C687]/20 border border-[#E6C687]/40 text-[#F3DFAF] text-[11px] font-sans font-bold tracking-wide whitespace-nowrap shrink-0">
                          {wedding.event.reception.time.replace(' WAT', '')}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal leading-tight">
                      {wedding.event.reception.venueName}
                    </h3>
                    {wedding.event.reception.date && (
                      <p className="text-[#E6C687] text-xs font-sans font-semibold tracking-wide mt-1">
                        {wedding.event.reception.date}
                      </p>
                    )}
                    <p className="text-brand-sand/85 text-sm font-sans leading-relaxed mt-2.5">
                      {wedding.event.reception.address}
                    </p>
                    <a
                      href={wedding.event.reception.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-brand-primary hover:bg-brand-primaryDark text-white text-[11px] font-sans font-bold tracking-[0.16em] uppercase transition-all shadow-md"
                    >
                      <span>Get Directions</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ) : wedding.event.church.venueName === wedding.event.reception.venueName ? (
                /* Unified Single Day Celebration Venue (e.g. Busonma & Bunigom) */
                <div className="space-y-4 mt-4">
                  <div className="rounded-2xl bg-white/[0.07] border border-[#E6C687]/25 p-5 backdrop-blur-sm">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-brand-cream/80 font-sans font-semibold">
                        Ceremony &amp; Celebration
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6C687]/20 border border-[#E6C687]/40 text-[#F3DFAF] text-[11px] font-sans font-bold tracking-wide whitespace-nowrap shrink-0">
                        1:00 PM
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-white font-normal leading-tight">
                      {wedding.event.church.venueName}
                    </h3>
                    <p className="text-brand-sand/85 text-sm font-sans leading-relaxed mt-2.5">
                      {wedding.event.church.address}
                    </p>
                    <a
                      href={wedding.event.church.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-brand-primary hover:bg-brand-primaryDark text-white text-[11px] font-sans font-bold tracking-[0.16em] uppercase transition-all shadow-md"
                    >
                      <span>Get Directions</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ) : (
                /* Split Venues — Clean Stacked Editorial Cards with Per-Event Directions */
                (() => {
                  const sameDay =
                    Boolean(wedding.event.church.date) &&
                    wedding.event.church.date === wedding.event.reception.date;

                  return (
                    <div className="space-y-4">
                      {sameDay && (
                        <p className="text-brand-cream/90 text-sm font-sans font-medium pb-1 border-b border-white/10">
                          {wedding.event.church.date}
                        </p>
                      )}

                      {/* Event 1 */}
                      <div className="rounded-2xl bg-white/[0.06] border border-[#E6C687]/25 hover:border-[#E6C687]/50 p-4 sm:p-5 backdrop-blur-sm transition-colors">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E6C687] font-sans font-bold">
                            01 &bull; {wedding.event.church.name}
                          </span>
                          {wedding.event.church.time && (
                            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-brand-cream text-[10px] sm:text-[11px] font-sans font-bold tracking-wide whitespace-nowrap shrink-0">
                              {wedding.event.church.time.replace(' WAT', '')}
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-2xl sm:text-[28px] text-white font-normal leading-tight">
                          {wedding.event.church.venueName}
                        </h3>
                        {!sameDay && wedding.event.church.date && (
                          <p className="text-[#E6C687]/90 text-xs font-sans font-medium mt-1">
                            {wedding.event.church.date}
                          </p>
                        )}
                        <p className="text-brand-sand/80 text-xs sm:text-sm font-sans leading-relaxed mt-2">
                          {wedding.event.church.address}
                        </p>
                        <a
                          href={wedding.event.church.directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3.5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-[#E6C687]/30 text-brand-cream text-[11px] font-sans font-bold tracking-[0.16em] uppercase transition-all"
                        >
                          <span>Get Directions</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#E6C687]" />
                        </a>
                      </div>

                      {/* Event 2 */}
                      <div className="rounded-2xl bg-white/[0.06] border border-[#E6C687]/25 hover:border-[#E6C687]/50 p-4 sm:p-5 backdrop-blur-sm transition-colors">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E6C687] font-sans font-bold">
                            02 &bull; {wedding.event.reception.name}
                          </span>
                          {wedding.event.reception.time && (
                            <span className="px-2.5 py-0.5 rounded-full bg-brand-primary/35 border border-brand-primaryLight/45 text-white text-[10px] sm:text-[11px] font-sans font-bold tracking-wide whitespace-nowrap shrink-0">
                              {wedding.event.reception.time.replace(' WAT', '')}
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-2xl sm:text-[28px] text-white font-normal leading-tight">
                          {wedding.event.reception.venueName}
                        </h3>
                        {!sameDay && wedding.event.reception.date && (
                          <p className="text-[#E6C687]/90 text-xs font-sans font-medium mt-1">
                            {wedding.event.reception.date}
                          </p>
                        )}
                        <p className="text-brand-sand/80 text-xs sm:text-sm font-sans leading-relaxed mt-2">
                          {wedding.event.reception.address}
                        </p>
                        <a
                          href={wedding.event.reception.directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3.5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-primary hover:bg-brand-primaryDark text-white text-[11px] font-sans font-bold tracking-[0.16em] uppercase transition-all shadow-md"
                        >
                          <span>Get Directions</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
