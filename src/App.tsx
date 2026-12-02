import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Disc3, Check, ArrowUpRight, MessageSquare, X, Copy, CheckCircle2, Menu,
} from 'lucide-react';
import {
  calculateEventQuote,
  formatCurrency,
  buildWhatsAppDispatchMessage,
  buildWhatsAppDispatchUrl,
  type EventTypeId,
  type AddOnId,
  type VendorConfig,
} from './utils/quoteLogic';

export const VENDOR_CONFIG: VendorConfig = {
  companyName: 'Apex 360 & Sound',
  city: 'Dallas, TX',
  baseHourlyRate: 275,
  minimumHours: 2,
  maximumHours: 6,
  eventTypeMultipliers: {
    Wedding: {
      label: 'Wedding',
      badge: 'Bridal Concierge · White-Glove Setup · Grand Entrance Production',
      basePackageFee: 300,
    },
    Corporate: {
      label: 'Corporate',
      badge: 'Custom Brand Activation · Live Lead Capture · Executive AV',
      basePackageFee: 300,
    },
    'Private Party': {
      label: 'Private Party',
      badge: 'VIP Nightclub Sound · Boiler-Room Energy · Red-Carpet Host',
      basePackageFee: 300,
    },
  },
  addOnPrices: {
    coldSparks: {
      id: 'coldSparks',
      title: 'Cold Spark Fountains',
      price: 250,
      subtitle:
        'Twin DMX indoor-safe titanium spark fountains projecting 12ft golden plumes on beat drops and grand entrances.',
      specs: 'Dual 750W DMX-512 · Zero Smoke · Venue Fire-Marshal Approved',
    },
    customOverlay: {
      id: 'customOverlay',
      title: 'Custom Video Overlay & Branding',
      price: 75,
      subtitle:
        'Bespoke motion-graphics frame, wedding monogram, or corporate sponsor watermark baked into every 360 slow-motion clip.',
      specs: '4K 60fps ProRes Alpha · Instant AirDrop & SMS Sharing',
    },
    fogMachine: {
      id: 'fogMachine',
      title: 'Fog/Cloud Machine',
      price: 150,
      subtitle:
        'Low-lying dry-ice acoustic cloud blanket that hugs the dancefloor for cinematic first dances and headline sets.',
      specs: '3000W Ultrasonic Chiller · Stays Ankle-Deep · Never Triggers Alarms',
    },
    roamingPhoto: {
      id: 'roamingPhoto',
      title: 'Roaming iPad Photographer',
      price: 300,
      subtitle:
        'Dedicated VIP attendant capturing candid table-side portraits, boomerangs, and live digital gallery transfers.',
      specs: 'Studio Ring-Light Rig · Live SMS & QR Delivery in 8 Seconds',
    },
  },
  whatsappNumber: '12145550199',
  mediaUrls: {
    heroVideoUrl:
      'https://assets.mixkit.co/videos/preview/mixkit-dj-playing-music-at-a-nightclub-4344-large.mp4',
    heroPosterUrl: '/src/assets/images/hero_vip_event_backdrop_1794827898078.jpg',
    spinner360Url: '/src/assets/images/gear_360_spinner_booth_1794827899496.jpg',
    pioneerDjUrl: '/src/assets/images/gear_pioneer_dj_deck_1794827900408.jpg',
    lightingRigUrl: '/src/assets/images/gear_lighting_rig_sparks_1794827900974.jpg',
  },
};

const DALLAS_LUXURY_VENUES = [
  'The Joule Hotel, Downtown Dallas',
  'The Adolphus Grand Ballroom',
  'Nasher Sculpture Center, Arts District',
  'The Ritz-Carlton, Uptown Dallas',
  'Hotel Crescent Court, Dallas',
  'The Mason Dallas, Oak Cliff',
];

interface EquipmentItem {
  id: string;
  index: string;
  name: string;
  category: string;
  tagline: string;
  imageUrl: string;
  specs: string[];
  highlightMetric: string;
}

const EQUIPMENT_ARSENAL: EquipmentItem[] = [
  {
    id: 'spinner-360',
    index: '01.',
    name: 'The 360 Spinner',
    category: 'Motorized Cinema Rig · 40" Tempered Obsidian Platform',
    tagline:
      'Whisper-quiet brushless motor arm capturing 120FPS ultra-slow-motion cinema loops with instant AirDrop & SMS delivery under 8 seconds.',
    imageUrl: VENDOR_CONFIG.mediaUrls.spinner360Url,
    specs: [
      '40" Aeronautical Aluminum & Tempered Glass Deck (5 VIP Guests)',
      '120FPS Ultra-Slow-Motion Capture with Auto Speed-Ramp',
      'Dedicated 5G Hotspot + Local Wi-Fi 6 Sharing Kiosk',
      'Bi-Color 5600K High-CRI Halo Diffuser + Gold Underglow',
    ],
    highlightMetric: '120 FPS · <8s AirDrop',
  },
  {
    id: 'pioneer-deck',
    index: '02.',
    name: 'The Pioneer DJ Deck',
    category: 'Flagship Club Console · CDJ-3000 & DJM-A9 Nexus Array',
    tagline:
      'Festival-grade 32-bit ESS D/A audio fidelity paired with QSC line-array subwoofers that deliver chest-thumping warmth without harsh ear fatigue.',
    imageUrl: VENDOR_CONFIG.mediaUrls.pioneerDjUrl,
    specs: [
      'Dual Pioneer CDJ-3000 Players + DJM-A9 4-Ch Club Mixer',
      'Custom Matte Carbon-Fiber Console Booth (Zero Cable Clutter)',
      'Dual QSC KS118 3600W Cardioid Subwoofers + K12.2 Tops',
      'Sennheiser EW-DX Digital Wireless Mics for Toasts',
    ],
    highlightMetric: '7,200W RMS · 32-Bit Audio',
  },
  {
    id: 'lighting-rig',
    index: '03.',
    name: 'The Lighting Rig',
    category: 'Timecoded DMX-512 Atmosphere · Cold Sparks & Moving Beams',
    tagline:
      'Concert-synchronized moving-head spot beams, wireless architectural uplights, and indoor-safe titanium cold-spark fountains.',
    imageUrl: VENDOR_CONFIG.mediaUrls.lightingRigUrl,
    specs: [
      '4x Chauvet Intimidator Hybrid 260W Moving-Head Beams',
      '16x Wireless RGBAW+UV Architectural Battery Uplights',
      'Twin DMX Titanium Cold-Spark Fountains (Zero Smoke)',
      'Live Sound-Switch DMX Timecode Beat-Drop Operator',
    ],
    highlightMetric: 'DMX-512 · 100% Venue Safe',
  },
];

interface ClientReview {
  id: string;
  clientName: string;
  roleOrEvent: string;
  organizationOrVenue: string;
  category: 'Wedding' | 'Corporate' | 'Private Party';
  source: 'The Knot · Best of Weddings' | 'Google Verified · 5.0 ★';
  date: string;
  metricOutcome: string;
  quote: string;
}

const VERIFIED_REVIEWS: ClientReview[] = [
  {
    id: 'rev-1',
    clientName: 'Victoria & Julian Sterling',
    roleOrEvent: 'Black-Tie Wedding Reception (260 Guests)',
    organizationOrVenue: 'The Joule Hotel · Downtown Dallas',
    category: 'Wedding',
    source: 'The Knot · Best of Weddings',
    date: 'October 2026',
    metricOutcome: '412 360-Videos Shared Live · Packed Dancefloor Until 1:30 AM',
    quote:
      'Before booking Apex 360 & Sound, we were terrified of cheesy wedding DJs with messy speaker wires. Their carbon-fiber Pioneer booth looked like an architectural sculpture, the cold sparks during our first dance left 260 guests breathless, and every single guest air-dropped their slow-motion 360 video before midnight.',
  },
  {
    id: 'rev-2',
    clientName: 'Marcus Vance',
    roleOrEvent: 'VP of Experiential Marketing · Annual Summit Gala',
    organizationOrVenue: 'AT&T Discovery District · Dallas, TX',
    category: 'Corporate',
    source: 'Google Verified · 5.0 ★',
    date: 'September 2026',
    metricOutcome: '1,180 Branded Social Impressions in 4 Hours · 98% Guest Participation',
    quote:
      'We needed an executive-level activation for 450 leadership attendees. Apex pre-engineered our corporate motion-graphics overlay onto the 360 rig and delivered nightclub-caliber sound that transitioned effortlessly from keynote awards to an electric afterparty.',
  },
  {
    id: 'rev-3',
    clientName: 'Camille & Devon Beaumont',
    roleOrEvent: 'Luxury Estate Wedding & Afterparty',
    organizationOrVenue: 'The Adolphus Grand Ballroom · Dallas',
    category: 'Wedding',
    source: 'The Knot · Best of Weddings',
    date: 'August 2026',
    metricOutcome: '4.5 Hours Non-Stop Open Format Mixing · Zero Audio Dropouts',
    quote:
      'The transition from strings during dinner to a full Ibiza-style club atmosphere with low-lying cloud fog and DMX beam lighting was unreal. Our planner said Apex was the most punctual, impeccably dressed production crew she has worked with in ten years.',
  },
  {
    id: 'rev-4',
    clientName: 'Elena Rostova',
    roleOrEvent: 'Director of Brand Events · Luxury Watch Launch',
    organizationOrVenue: 'Nasher Sculpture Center · Arts District',
    category: 'Corporate',
    source: 'Google Verified · 5.0 ★',
    date: 'July 2026',
    metricOutcome: '340+ VIP Captures · Instant Custom Watermarked Reels',
    quote:
      'Our Geneva executives have extraordinarily high visual standards. Apex 360 & Sound matched our warm gold lighting palette to the millimeter, and the roaming iPad photographer captured magazine-grade candids that guests posted to Instagram within seconds.',
  },
  {
    id: 'rev-5',
    clientName: 'Darius & Simone Thorne',
    roleOrEvent: '40th Milestone Private Penthouse Soirée',
    organizationOrVenue: 'Hall Arts Residences Penthouse · Dallas',
    category: 'Private Party',
    source: 'Google Verified · 5.0 ★',
    date: 'June 2026',
    metricOutcome: '5 Hours Peak Energy · Custom R&B / House / Afrobeats Set',
    quote:
      'We wanted our penthouse celebration to feel like an invite-only Mayfair members club. The DJ read the room with surgical precision, and the 360 spinner was the undisputed centerpiece of the night.',
  },
  {
    id: 'rev-6',
    clientName: 'Sophia & Harrison Blake',
    roleOrEvent: 'New Year’s Eve Black-Tie Wedding',
    organizationOrVenue: 'The Ritz-Carlton · Uptown Dallas',
    category: 'Wedding',
    source: 'The Knot · Best of Weddings',
    date: 'May 2026',
    metricOutcome: 'Synchronized Midnight Cold Spark Drop · 310 Guests',
    quote:
      'When the countdown hit zero, the twin cold spark fountains fired in exact sync with the beat drop while the 360 camera spun around us in the center of the floor. Worth every single penny.',
  },
];

// ============================================================================
// MOTION PHYSICS ENGINE HOOKS
// ============================================================================

/**
 * 1. The Perpetual `useScrollReveal` Hook (Re-Triggers Every Time)
 * Checks `entry.isIntersecting` on every scroll pass:
 * - If true: applies `opacity-100 translate-y-0`
 * - If false: resets to `opacity-0 translate-y-12`
 * Never calls `observer.unobserve()` so elements re-animate every time they enter.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(threshold = 0.1) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          } else {
            setIsVisible(false);
          }
        });
      },
      {
        threshold,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  const revealClassName = `${
    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
  } transition-all duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform`;

  return { ref, isVisible, revealClassName };
}

/**
 * Staggered Reveal Container Component using Perpetual `useScrollReveal`
 */
interface RevealBlockProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
  threshold?: number;
}

const RevealBlock: React.FC<RevealBlockProps> = React.memo(
  ({ children, delayMs = 0, className = '', threshold = 0.08 }) => {
    const { ref, isVisible, revealClassName } = useScrollReveal<HTMLDivElement>(threshold);
    return (
      <div
        ref={ref}
        data-revealed={isVisible ? 'true' : 'false'}
        style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
        className={`${revealClassName} ${className}`}
      >
        {children}
      </div>
    );
  }
);
RevealBlock.displayName = 'RevealBlock';

/**
 * 2. The `useMagneticHover` Hook
 * Tracks cursor coordinates relative to a button ref and pulls the button
 * toward the cursor within a 15px radius using `transform: translate(x, y)`.
 */
export function useMagneticHover(maxRadiusPx = 15) {
  const elementRef = useRef<HTMLButtonElement | null>(null);
  const [pull, setPull] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const el = elementRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const rawX = (e.clientX - centerX) * 0.28;
      const rawY = (e.clientY - centerY) * 0.35;

      const distance = Math.hypot(rawX, rawY);
      if (distance > maxRadiusPx && distance > 0) {
        const scale = maxRadiusPx / distance;
        setPull({
          x: Number((rawX * scale).toFixed(2)),
          y: Number((rawY * scale).toFixed(2)),
        });
      } else {
        setPull({
          x: Number(rawX.toFixed(2)),
          y: Number(rawY.toFixed(2)),
        });
      }
    },
    [maxRadiusPx]
  );

  const onMouseLeave = useCallback(() => {
    setPull({ x: 0, y: 0 });
  }, []);

  const magneticStyle: React.CSSProperties = {
    transform: `translate(${pull.x}px, ${pull.y}px)`,
    transition:
      pull.x === 0 && pull.y === 0
        ? 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)'
        : 'transform 60ms linear',
  };

  return { elementRef, onMouseMove, onMouseLeave, magneticStyle, pull };
}

/**
 * 3. The `useNumberTicker` Hook
 * Smoothly rolls a dollar amount up or down like a digital odometer using
 * `requestAnimationFrame` whenever the target number changes.
 */
export function useNumberTicker(targetValue: number, durationMs = 420): number {
  const [displayValue, setDisplayValue] = useState<number>(targetValue);
  const currentValueRef = useRef<number>(targetValue);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    const startValue = currentValueRef.current;
    const endValue = targetValue;
    if (startValue === endValue) return;

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const nextVal = Math.round(startValue + (endValue - startValue) * eased);

      currentValueRef.current = nextVal;
      setDisplayValue(nextVal);

      if (progress < 1) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        currentValueRef.current = endValue;
        setDisplayValue(endValue);
      }
    };

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
    }
    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [targetValue, durationMs]);

  return displayValue;
}

// ============================================================================
// MAGNETIC CTA BUTTON COMPONENT
// ============================================================================

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'gold' | 'ice' | 'glass';
  className?: string;
  ariaLabel?: string;
  testId?: string;
}

const MagneticButton: React.FC<MagneticButtonProps> = React.memo(
  ({ children, onClick, variant = 'gold', className = '', ariaLabel, testId }) => {
    const { elementRef, onMouseMove, onMouseLeave, magneticStyle } = useMagneticHover(15);

    const baseVariantStyles =
      variant === 'gold'
        ? 'bg-[#E5B84B] text-[#05090C] font-semibold shadow-[0_0_30px_rgba(229,184,75,0.3)] hover:bg-[#F0C75E]'
        : variant === 'ice'
        ? 'bg-[#38BDF8] text-[#05090C] font-semibold shadow-[0_0_30px_rgba(56,189,248,0.3)] hover:bg-[#7DD3FC]'
        : 'bg-white/[0.04] text-white font-medium border border-white/15 hover:bg-white/[0.08] hover:border-[#E5B84B]/60';

    return (
      <button
        ref={elementRef}
        type="button"
        aria-label={ariaLabel}
        data-testid={testId}
        onClick={onClick}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={magneticStyle}
        className={`neon-border-draw relative overflow-hidden rounded-lg px-5 py-3 sm:px-6 sm:py-3.5 text-sm tracking-tight shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B84B] ${baseVariantStyles} ${className}`}
      >
        <span className="relative z-10 inline-flex items-center justify-center gap-2 max-w-full">
          {children}
        </span>
      </button>
    );
  }
);
MagneticButton.displayName = 'MagneticButton';

// ============================================================================
// DIGITAL ODOMETER DISPLAY USING `useNumberTicker`
// ============================================================================

const AnimatedOdometer: React.FC<{ value: number; testId?: string }> = React.memo(
  ({ value, testId = 'quote-odometer-total' }) => {
    const animatedAmount = useNumberTicker(value, 420);
    return (
      <span
        data-testid={testId}
        className="tabular-nums tracking-tight font-bold text-white inline-block"
      >
        {formatCurrency(animatedAmount)}
      </span>
    );
  }
);
AnimatedOdometer.displayName = 'AnimatedOdometer';

// ============================================================================
// ISOLATED EVENT QUOTE ENGINE (<EventQuoteEngine />)
// ============================================================================

export interface LiveQuoteSnapshot {
  url: string;
  message: string;
  estimatedTotal: number;
  eventType: EventTypeId;
  hours: number;
  venueName: string;
  eventDate: string;
}

interface EventQuoteEngineProps {
  config: VendorConfig;
  onDispatchQuote: (payload: LiveQuoteSnapshot) => void;
  onQuoteChange?: (snapshot: LiveQuoteSnapshot) => void;
}

export const EventQuoteEngine: React.FC<EventQuoteEngineProps> = React.memo(
  ({ config, onDispatchQuote, onQuoteChange }) => {
    const [eventType, setEventType] = useState<EventTypeId>('Wedding');
    const [hours, setHours] = useState<number>(2);
    const [selectedAddOns, setSelectedAddOns] = useState<AddOnId[]>([]);
    const [eventDate, setEventDate] = useState<string>('2027-05-22');
    const [venueName, setVenueName] = useState<string>('The Joule Hotel, Downtown Dallas');
    const [guestCount, setGuestCount] = useState<string>('180 Guests');
    const [validationError, setValidationError] = useState<string | null>(null);

    const toggleAddOn = useCallback((id: AddOnId) => {
      setSelectedAddOns((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    }, []);

    const breakdown = useMemo(
      () =>
        calculateEventQuote(config, {
          eventType,
          hours,
          selectedAddOns,
        }),
      [config, eventType, hours, selectedAddOns]
    );

    const currentSnapshot = useMemo<LiveQuoteSnapshot>(() => {
      const input = {
        eventType,
        hours,
        selectedAddOns,
        eventDate,
        venueName,
        guestCount,
      };
      return {
        url: buildWhatsAppDispatchUrl(config, input, breakdown),
        message: buildWhatsAppDispatchMessage(config, input, breakdown),
        estimatedTotal: breakdown.estimatedTotal,
        eventType,
        hours,
        venueName,
        eventDate,
      };
    }, [config, eventType, hours, selectedAddOns, eventDate, venueName, guestCount, breakdown]);

    // Sync live quote snapshot with Sticky Mobile WhatsApp Bottom Bar
    useEffect(() => {
      if (onQuoteChange) {
        onQuoteChange(currentSnapshot);
      }
    }, [currentSnapshot, onQuoteChange]);

    const animatedHourlySubtotal = useNumberTicker(breakdown.hourlyTotal, 360);

    const handleWhatsAppDispatch = useCallback(() => {
      if (!venueName.trim()) {
        setValidationError(
          'Please enter your target Dallas/Fort Worth venue or neighborhood before locking in your quote.'
        );
        return;
      }
      if (!eventDate.trim()) {
        setValidationError(
          'Please select a target event date so we can verify crew availability.'
        );
        return;
      }
      setValidationError(null);

      try {
        window.open(currentSnapshot.url, '_blank', 'noopener,noreferrer');
      } catch {
        // Fallback handled by confirmation modal
      }

      onDispatchQuote(currentSnapshot);
    }, [venueName, eventDate, currentSnapshot, onDispatchQuote]);

    const eventTypes: EventTypeId[] = ['Wedding', 'Corporate', 'Private Party'];
    const addOnList = Object.values(config.addOnPrices);

    return (
      <div className="relative transition-all duration-700">
        {/* Layer 2: Ambient Club LED Breathing Orbs behind <EventQuoteEngine /> */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 w-72 h-72 sm:w-96 sm:h-96 rounded-full opacity-35 blur-3xl animate-club-led"
          style={{
            background:
              'radial-gradient(circle, rgba(229,184,75,0.42) 0%, rgba(56,189,248,0.12) 55%, transparent 75%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-8 w-72 h-72 sm:w-96 sm:h-96 rounded-full opacity-30 blur-3xl animate-club-led-delayed"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.36) 0%, rgba(229,184,75,0.1) 55%, transparent 75%)',
          }}
        />

        <div
          data-testid="event-quote-engine"
          className="relative z-10 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-10 backdrop-blur-xl"
          style={{
            backgroundImage:
              'radial-gradient(650px circle at 85% 15%, rgba(229, 184, 75, 0.11), transparent 60%), radial-gradient(550px circle at 10% 90%, rgba(56, 189, 248, 0.08), transparent 60%)',
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left 7 Columns: Interactive Controls */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              {/* Step 1: Event Type Selector */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                  <span className="text-xs font-medium text-white/60 whitespace-nowrap">
                    01. Select Event Experience
                  </span>
                  <span className="text-xs text-[#E5B84B] truncate">
                    {config.eventTypeMultipliers[eventType].badge}
                  </span>
                </div>
                <div
                  role="group"
                  aria-label="Event Type Selector"
                  className="grid grid-cols-3 gap-1.5 sm:gap-2.5 p-1.5 rounded-xl bg-black/50 border border-white/10"
                >
                  {eventTypes.map((type) => {
                    const isActive = eventType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEventType(type)}
                        aria-pressed={isActive}
                        className={`py-2.5 sm:py-3 px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 truncate ${
                          isActive
                            ? 'bg-[#E5B84B] text-[#05090C] shadow-[0_0_25px_rgba(229,184,75,0.35)]'
                            : 'text-white/75 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Performance Duration Slider (Touch-Friendly h-6 w-6 Thumb) */}
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <label
                    htmlFor="duration-slider"
                    className="text-xs font-medium text-white/60"
                  >
                    02. Performance Duration ({config.minimumHours}–{config.maximumHours} Hours)
                  </label>
                  <div className="flex items-baseline gap-1.5 shrink-0 whitespace-nowrap">
                    <span
                      data-testid="selected-hours-label"
                      className="text-lg sm:text-xl font-bold text-white tabular-nums whitespace-nowrap"
                    >
                      {hours} Hours
                    </span>
                    <span className="text-xs text-white/50 tabular-nums whitespace-nowrap">
                      · {formatCurrency(animatedHourlySubtotal)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <input
                    id="duration-slider"
                    type="range"
                    min={config.minimumHours}
                    max={config.maximumHours}
                    step={1}
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    aria-label="Duration in Hours"
                    className="touch-range-slider w-full h-2.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-[#E5B84B] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#E5B84B] [&::-webkit-slider-thumb]:shadow-[0_0_14px_rgba(229,184,75,0.9)] [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#E5B84B] [&::-moz-range-thumb]:border-0"
                  />
                  <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                    {[2, 3, 4, 5, 6].map((hr) => {
                      const activeHr = hours === hr;
                      return (
                        <button
                          key={hr}
                          type="button"
                          onClick={() => setHours(hr)}
                          aria-label={`Set duration to ${hr} Hours`}
                          className={`flex-1 py-2 px-1 rounded-md text-[11px] sm:text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            activeHr
                              ? 'bg-white/15 text-[#E5B84B] border border-[#E5B84B]/50'
                              : 'bg-white/[0.02] text-white/50 hover:text-white/80 border border-transparent'
                          }`}
                        >
                          {hr} Hrs
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 3: VIP Add-On Grid (grid-cols-1 gap-3 sm:grid-cols-2) */}
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-xs font-medium text-white/60">
                    03. VIP Production Add-Ons (The Upsell Matrix)
                  </span>
                  <span className="text-xs text-white/50 tabular-nums">
                    {selectedAddOns.length} of {addOnList.length} active
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {addOnList.map((addon, index) => {
                    const isSelected = selectedAddOns.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddOn(addon.id)}
                        aria-pressed={isSelected}
                        data-testid={`addon-card-${addon.id}`}
                        style={{
                          transitionDelay: `${index * 90}ms`,
                          backgroundImage: isSelected
                            ? 'radial-gradient(280px circle at 90% 10%, rgba(229, 184, 75, 0.22), transparent 70%)'
                            : undefined,
                        }}
                        className={`group text-left p-4 sm:p-5 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-[#E5B84B] bg-white/[0.06] shadow-[0_0_25px_rgba(229,184,75,0.16)]'
                            : 'border-white/10 bg-black/40 hover:border-white/25 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <span className="text-sm font-semibold text-white leading-snug">
                              {addon.title}{' '}
                              <span className="text-[#E5B84B] tabular-nums">
                                (+${addon.price})
                              </span>
                            </span>
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all duration-150 ${
                                isSelected
                                  ? 'bg-[#E5B84B] text-[#05090C] shadow-[0_0_14px_rgba(229,184,75,0.85)] animate-float'
                                  : 'border border-white/25 bg-white/5 text-transparent group-hover:border-white/40'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          </div>
                          <p className="text-xs text-white/60 leading-relaxed mb-3">
                            {addon.subtitle}
                          </p>
                        </div>
                        <div className="text-[11px] text-white/45 pt-2 border-t border-white/5">
                          {addon.specs}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Event Logistics for Direct WhatsApp Dispatch */}
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-white/60">
                    04. Event Date &amp; Venue Dispatch Details
                  </span>
                  <span className="text-xs text-white/45 hidden sm:inline">
                    Pre-fills your instant WhatsApp booking sheet
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="event-date-input"
                      className="block text-xs text-white/60 mb-1.5"
                    >
                      Event Date
                    </label>
                    <input
                      id="event-date-input"
                      type="date"
                      value={eventDate}
                      onChange={(e) => {
                        setEventDate(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2.5 text-xs text-white tabular-nums focus:border-[#E5B84B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="event-venue-input"
                      className="block text-xs text-white/60 mb-1.5"
                    >
                      Dallas / Fort Worth Venue
                    </label>
                    <input
                      id="event-venue-input"
                      type="text"
                      value={venueName}
                      placeholder="e.g. The Joule Hotel, Dallas"
                      onChange={(e) => {
                        setVenueName(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-[#E5B84B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="event-guests-input"
                      className="block text-xs text-white/60 mb-1.5"
                    >
                      Estimated Attendance
                    </label>
                    <select
                      id="event-guests-input"
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2.5 text-xs text-white focus:border-[#E5B84B] focus:outline-none"
                    >
                      <option value="75–120 Guests">75–120 Guests</option>
                      <option value="180 Guests">150–200 Guests</option>
                      <option value="250–350 Guests">250–350 Guests</option>
                      <option value="400+ VIP Gala">400+ VIP Gala</option>
                    </select>
                  </div>
                </div>

                {/* Quick Venue Presets */}
                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-white/45">
                  <span>Quick Venue Select:</span>
                  {DALLAS_LUXURY_VENUES.slice(0, 4).map((preset, idx) => (
                    <React.Fragment key={preset}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <button
                        type="button"
                        onClick={() => {
                          setVenueName(preset);
                          if (validationError) setValidationError(null);
                        }}
                        className="text-white/65 hover:text-[#E5B84B] underline-offset-4 hover:underline transition-colors cursor-pointer"
                      >
                        {preset.split(',')[0]}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Live Odometer Summary & 1-Click WhatsApp Dispatch */}
            <div
              data-testid="quote-summary-card"
              style={{
                backgroundImage:
                  'radial-gradient(420px circle at 90% 10%, rgba(229, 184, 75, 0.14), transparent 65%), radial-gradient(380px circle at 10% 95%, rgba(56, 189, 248, 0.1), transparent 65%)',
              }}
              className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-[#E5B84B]/35 bg-[#070C12]/95 p-5 sm:p-8 space-y-5 sm:space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_35px_rgba(229,184,75,0.08)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-medium text-[#E5B84B] tracking-wide">
                    Live Production Estimate
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    {eventType} Package Build
                  </h3>
                </div>
                <span className="inline-flex items-center rounded-md border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-1 text-xs font-semibold text-[#38BDF8] tabular-nums animate-float">
                  {hours} Hrs · {config.city}
                </span>
              </div>

              {/* Odometer Total Display */}
              <div
                className="py-5 px-4 sm:px-5 rounded-xl border border-[#E5B84B]/35 bg-white/[0.03] relative overflow-hidden"
                style={{
                  backgroundImage:
                    'radial-gradient(300px circle at 50% 50%, rgba(229, 184, 75, 0.18), transparent 75%)',
                }}
              >
                <div className="text-xs text-white/65 mb-1">
                  Estimated Total (All-Inclusive Production)
                </div>
                <div className="text-4xl sm:text-5xl font-bold tracking-tight">
                  <AnimatedOdometer value={breakdown.estimatedTotal} />
                </div>
                <div className="mt-2.5 text-[11px] sm:text-xs text-white/60 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                  <span className="text-[#E5B84B] font-medium">Zero Hidden Venue Fees</span>
                  <span aria-hidden="true" className="text-white/30">·</span>
                  <span>$0 Stripe / Card Surcharges</span>
                </div>
              </div>

              {/* Itemized Line Breakdown */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-3 text-white/80">
                  <span className="leading-snug">
                    {eventType} Staging, Acoustic Calibration &amp; Crew
                  </span>
                  <span className="tabular-nums font-semibold text-white shrink-0">
                    {formatCurrency(breakdown.baseFee)}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3 text-white/80">
                  <span className="leading-snug">
                    360 Booth &amp; Pioneer DJ Performance ({hours} hrs @ ${config.baseHourlyRate}/hr)
                  </span>
                  <span className="tabular-nums font-semibold text-white shrink-0">
                    {formatCurrency(animatedHourlySubtotal)}
                  </span>
                </div>

                {breakdown.selectedAddOnItems.length > 0 ? (
                  <div className="pt-2.5 border-t border-white/10 space-y-2">
                    <div className="text-white/55 font-medium">Selected VIP Add-Ons:</div>
                    {breakdown.selectedAddOnItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-3 text-[#E5B84B]"
                      >
                        <span className="inline-flex items-start gap-1.5 leading-snug">
                          <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 animate-float" />
                          <span>{item.title}</span>
                        </span>
                        <span className="tabular-nums font-semibold shrink-0">
                          +{formatCurrency(item.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-2.5 border-t border-white/10 text-white/50 leading-relaxed">
                    No optional VIP add-ons selected yet — toggle cards on the left to customize.
                  </div>
                )}

                <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/55">
                  <span className="truncate max-w-full">
                    Venue: <strong className="text-white/85 font-medium">{venueName || 'Dallas, TX'}</strong>
                  </span>
                  <span className="tabular-nums text-[#38BDF8] font-medium shrink-0">
                    Date: {eventDate || 'TBD'}
                  </span>
                </div>
              </div>

              {validationError && (
                <div
                  role="alert"
                  className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-200"
                >
                  {validationError}
                </div>
              )}

              {/* Primary WhatsApp Dispatch Trigger */}
              <div className="pt-2 space-y-3">
                <MagneticButton
                  variant="gold"
                  onClick={handleWhatsAppDispatch}
                  testId="whatsapp-dispatch-btn"
                  className="w-full py-3.5 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-bold whitespace-normal leading-snug text-center shadow-[0_0_35px_rgba(229,184,75,0.4)]"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span className="leading-tight">
                    Check Date Availability &amp; Lock In Quote
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </MagneticButton>

                <p className="text-[11px] text-center text-white/50 leading-relaxed">
                  1-Click Direct WhatsApp Dispatch to our Senior Producer in {config.city}. Instant date verification without credit card holds.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
EventQuoteEngine.displayName = 'EventQuoteEngine';

// ============================================================================
// 3D-TILTING BENTO CARD WITH CURSOR RADIAL SPOTLIGHT & SLEEK P-5 MOBILE PADDING
// ============================================================================

interface EquipmentCardProps {
  gear: EquipmentItem;
  index: number;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onConfigureWithGear: () => void;
}

const EquipmentBentoCard: React.FC<EquipmentCardProps> = React.memo(
  ({ gear, index, isSelected, onSelect, onConfigureWithGear }) => {
    const { ref: revealRef, revealClassName } = useScrollReveal<HTMLDivElement>(0.1);
    const [motionState, setMotionState] = useState<{
      rx: number;
      ry: number;
      spotX: number;
      spotY: number;
      isHovered: boolean;
    }>({
      rx: 0,
      ry: 0,
      spotX: 200,
      spotY: 140,
      isHovered: false,
    });

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const normX = localX / rect.width - 0.5;
      const normY = localY / rect.height - 0.5;

      setMotionState({
        rx: Number((-normY * 8).toFixed(2)),
        ry: Number((normX * 8).toFixed(2)),
        spotX: Math.round(localX),
        spotY: Math.round(localY),
        isHovered: true,
      });
    }, []);

    const handleMouseLeave = useCallback(() => {
      setMotionState((prev) => ({
        ...prev,
        rx: 0,
        ry: 0,
        isHovered: false,
      }));
    }, []);

    return (
      <div
        ref={revealRef}
        style={{ transitionDelay: `${index * 150}ms` }}
        className={`col-span-1 ${revealClassName}`}
      >
        <div
          data-testid={`arsenal-card-${gear.id}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={() => onSelect(gear.id)}
          style={{
            transform: `perspective(1000px) rotateX(${motionState.rx}deg) rotateY(${motionState.ry}deg)`,
            transition: motionState.isHovered
              ? 'transform 80ms linear'
              : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className={`group relative h-full rounded-2xl overflow-hidden border transition-colors cursor-pointer flex flex-col justify-between ${
            isSelected
              ? 'border-[#E5B84B]/65 bg-white/[0.04]'
              : 'border-white/10 bg-white/[0.02] hover:border-white/25'
          }`}
        >
          {/* Layer 3: Cursor-Tracked Neon Radial Spotlight across Card Surface & Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            style={{
              opacity: motionState.isHovered ? 1 : 0,
              background: `radial-gradient(420px circle at ${motionState.spotX}px ${motionState.spotY}px, rgba(229, 184, 75, 0.22), rgba(56, 189, 248, 0.08) 45%, transparent 75%)`,
            }}
          />

          {/* Image Backdrop with Fallback Container */}
          <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#0A1118] shrink-0">
            <img
              src={gear.imageUrl}
              alt={gear.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05090C] via-[#05090C]/50 to-transparent" />

            <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-xs text-white/80">
              <span className="font-semibold text-[#E5B84B]">{gear.index}</span>
              <span className="tabular-nums text-white/90 animate-float">
                {gear.highlightMetric}
              </span>
            </div>
          </div>

          {/* Content & Specs with p-5 mobile padding */}
          <div className="relative z-10 p-5 md:p-6 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] text-white/50 mb-0.5">{gear.category}</div>
                  <h3 className="text-xl font-bold text-white">{gear.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onConfigureWithGear();
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] hover:border-[#E5B84B]/60 hover:text-[#E5B84B] text-[11px] font-medium text-white/85 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Select →
                </button>
              </div>

              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                {gear.tagline}
              </p>
            </div>

            {/* Technical Specs List */}
            <div className="pt-3.5 border-t border-white/10 space-y-2">
              {gear.specs.map((spec, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 text-xs text-white/75"
                >
                  <Check className="w-3.5 h-3.5 text-[#E5B84B] shrink-0 mt-0.5 animate-float" />
                  <span>{spec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
);
EquipmentBentoCard.displayName = 'EquipmentBentoCard';

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const skipPreloader = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [preloaderPhase, setPreloaderPhase] = useState<'charging' | 'flash' | 'done'>(
    skipPreloader ? 'done' : 'charging'
  );
  const [heroRevealKey, setHeroRevealKey] = useState<number>(0);

  // Scroll-scrub ref for hero video parallax
  const heroVideoWrapperRef = useRef<HTMLDivElement>(null);

  // Equipment Arsenal active card
  const [activeGearId, setActiveGearId] = useState<string>('spinner-360');

  // Review category filter
  const [reviewFilter, setReviewFilter] = useState<
    'All' | 'Wedding' | 'Corporate' | 'Private Party'
  >('All');

  // Live quote snapshot for the Sticky Mobile WhatsApp Bottom Bar
  const [liveQuote, setLiveQuote] = useState<LiveQuoteSnapshot>(() => {
    const initialInput = {
      eventType: 'Wedding' as const,
      hours: 2,
      selectedAddOns: [] as AddOnId[],
      eventDate: '2027-05-22',
      venueName: 'The Joule Hotel, Downtown Dallas',
      guestCount: '180 Guests',
    };
    const initialBreakdown = calculateEventQuote(VENDOR_CONFIG, initialInput);
    return {
      url: buildWhatsAppDispatchUrl(VENDOR_CONFIG, initialInput, initialBreakdown),
      message: buildWhatsAppDispatchMessage(VENDOR_CONFIG, initialInput, initialBreakdown),
      estimatedTotal: initialBreakdown.estimatedTotal,
      eventType: 'Wedding',
      hours: 2,
      venueName: initialInput.venueName,
      eventDate: initialInput.eventDate,
    };
  });

  // WhatsApp Dispatch Modal / Confirmation Drawer state
  const [dispatchModal, setDispatchModal] = useState<LiveQuoteSnapshot | null>(null);
  const [copiedDispatch, setCopiedDispatch] = useState<boolean>(false);

  // Mobile Three-Line Menu Drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Layer 1: The Beat Drop Preloader (charges 1.2s, camera-flashes 0.35s, then unmounts completely)
  useEffect(() => {
    if (preloaderPhase === 'charging') {
      const chargeTimer = window.setTimeout(() => {
        setPreloaderPhase('flash');
      }, 1200);
      return () => window.clearTimeout(chargeTimer);
    }
    if (preloaderPhase === 'flash') {
      const doneTimer = window.setTimeout(() => {
        setPreloaderPhase('done');
      }, 350);
      return () => window.clearTimeout(doneTimer);
    }
  }, [preloaderPhase]);

  // Functional Smooth Scroll Navigation
  const scrollToSection = useCallback((id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    setMobileMenuOpen(false);
    scrollToSection('hero-section');
    setPreloaderPhase('charging');
    setHeroRevealKey((prev) => prev + 1);
  }, [scrollToSection]);

  // Hardware-accelerated scroll scrub for Hero video backdrop
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const el = heroVideoWrapperRef.current;
          if (el) {
            const scrollY = window.scrollY;
            const progress = Math.min(scrollY / 700, 1);
            const scale = 1 + progress * 0.12;
            const opacity = Math.max(0.18, 1 - progress * 0.75);
            el.style.transform = `scale3d(${scale}, ${scale}, 1) translate3d(0, ${
              scrollY * 0.15
            }px, 0)`;
            el.style.opacity = String(opacity);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleDispatchQuote = useCallback((payload: LiveQuoteSnapshot) => {
    setDispatchModal(payload);
    setCopiedDispatch(false);
  }, []);

  const handleMobileBarDispatch = useCallback(() => {
    try {
      window.open(liveQuote.url, '_blank', 'noopener,noreferrer');
    } catch {
      // Fallback handled by modal
    }
    setDispatchModal(liveQuote);
    setCopiedDispatch(false);
  }, [liveQuote]);

  const handleOpenWhatsAppWindow = useCallback(() => {
    if (!dispatchModal) return;
    window.open(dispatchModal.url, '_blank', 'noopener,noreferrer');
  }, [dispatchModal]);

  const handleCopyDispatchText = useCallback(() => {
    if (!dispatchModal) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(dispatchModal.message).catch(() => {});
    }
    setCopiedDispatch(true);
  }, [dispatchModal]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === 'All') return VERIFIED_REVIEWS;
    return VERIFIED_REVIEWS.filter((r) => r.category === reviewFilter);
  }, [reviewFilter]);

  const HERO_KPI_ITEMS = useMemo(
    () => [
      {
        metric: '120 FPS',
        detail: 'Ultra-Slow-Motion 360 Capture · Instant AirDrop',
        accent: false,
      },
      {
        metric: '7,200W RMS',
        detail: 'Pioneer CDJ-3000 + Dual QSC Sub Array',
        accent: false,
      },
      {
        metric: '480+ Events',
        detail: 'Produced Across Dallas, Highland Park & Fort Worth',
        accent: false,
      },
      {
        metric: '5.0 ★ Rating',
        detail: '140+ Verified Reviews on Google & The Knot',
        accent: true,
      },
    ],
    []
  );

  const mobileBarAnimatedTotal = useNumberTicker(liveQuote.estimatedTotal, 420);

  return (
    <div className="bg-[#05090C] text-white font-ui-sans relative pb-24 md:pb-0 selection:bg-[#E5B84B]/30">
      {/* Embedded 5-Layer Theatrical Motion & Physics Stylesheet */}
      <style>{`
        @keyframes beatDropSpin {
          0% { transform: rotate(0deg) scale(0.88); filter: drop-shadow(0 0 12px rgba(229,184,75,0.4)); }
          65% { transform: rotate(290deg) scale(1.08); filter: drop-shadow(0 0 36px rgba(229,184,75,0.95)); }
          100% { transform: rotate(360deg) scale(1.18); filter: drop-shadow(0 0 55px rgba(56,189,248,1)); }
        }
        @keyframes waveformPulse {
          0%, 100% { transform: scaleY(0.35); opacity: 0.5; }
          50% { transform: scaleY(1.25); opacity: 1; }
        }
        @keyframes cameraFlashExposure {
          0% { opacity: 1; background-color: #FFFFFF; }
          40% { opacity: 0.85; background-color: #E5B84B; }
          100% { opacity: 0; background-color: transparent; }
        }
        @keyframes clubLedBreathe {
          0%, 100% { transform: scale(1) translate3d(0, 0, 0); opacity: 0.32; }
          50% { transform: scale(1.1) translate3d(12px, -10px, 0); opacity: 0.52; }
        }
        @keyframes floatVertical {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes wordClipRise {
          0% {
            clip-path: inset(0 0 100% 0);
            transform: translate3d(0, 105%, 0);
            opacity: 0;
          }
          100% {
            clip-path: inset(0 0 0% 0);
            transform: translate3d(0, 0, 0);
            opacity: 1;
          }
        }
        @keyframes marqueeLeft {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes marqueeRight {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0%, 0, 0); }
        }
        .animate-club-led {
          animation: clubLedBreathe 8s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .animate-club-led-delayed {
          animation: clubLedBreathe 8s ease-in-out 4s infinite;
          will-change: transform, opacity;
        }
        .animate-float {
          animation: floatVertical 4s ease-in-out infinite;
          will-change: transform;
        }
        .word-rise-1 {
          animation: wordClipRise 0.75s cubic-bezier(0.16, 1, 0.3, 1) 0.08s both;
        }
        .word-rise-2 {
          animation: wordClipRise 0.75s cubic-bezier(0.16, 1, 0.3, 1) 0.22s both;
        }
        .word-rise-3 {
          animation: wordClipRise 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.36s both;
        }
        .marquee-track-left {
          display: flex;
          width: max-content;
          animation: marqueeLeft 24s linear infinite;
          will-change: transform;
        }
        .marquee-track-right {
          display: flex;
          width: max-content;
          animation: marqueeRight 28s linear infinite;
          will-change: transform;
        }
        .neon-border-draw::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1.5px;
          background: linear-gradient(120deg, transparent 20%, #E5B84B 50%, #38BDF8 80%, transparent 100%);
          background-size: 220% 220%;
          background-position: 100% 0;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.2s ease, background-position 0.45s ease;
          pointer-events: none;
        }
        .neon-border-draw:hover::after {
          opacity: 1;
          background-position: 0 100%;
        }
        .pb-safe {
          padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
        }
        @media (prefers-reduced-motion: reduce) {
          .word-rise-1, .word-rise-2, .word-rise-3, .marquee-track-left, .marquee-track-right, .animate-club-led, .animate-club-led-delayed, .animate-float {
            animation: none !important;
            transform: none !important;
            clip-path: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      {/* 1. THE "BEAT DROP" PRELOADER OVERLAY */}
      {preloaderPhase !== 'done' && (
        <div
          data-testid="beat-drop-preloader"
          aria-live="polite"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none ${
            preloaderPhase === 'flash'
              ? 'animate-[cameraFlashExposure_0.35s_ease-out_forwards]'
              : 'bg-[#05090C]'
          }`}
        >
          {preloaderPhase === 'charging' && (
            <div className="flex flex-col items-center gap-6 px-6 text-center">
              <div className="relative flex items-center justify-center w-28 h-28 rounded-full border border-[#E5B84B]/40 bg-white/[0.02]">
                <Disc3
                  className="w-14 h-14 text-[#E5B84B]"
                  style={{
                    animation: 'beatDropSpin 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                  }}
                />
              </div>

              {/* Audio Waveform Charge Bars */}
              <div className="flex items-end justify-center gap-1.5 h-8" aria-hidden="true">
                {[0.1, 0.25, 0.05, 0.35, 0.15, 0.4, 0.2, 0.3, 0.1].map((delay, idx) => (
                  <span
                    key={idx}
                    className="w-1.5 h-full rounded-full bg-gradient-to-t from-[#E5B84B] to-[#38BDF8]"
                    style={{
                      animation: `waveformPulse 0.45s ease-in-out ${delay}s infinite`,
                    }}
                  />
                ))}
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-widest text-[#E5B84B]">
                  {VENDOR_CONFIG.companyName}
                </p>
                <p className="text-xs text-white/50">
                  Calibrating 360 Cinema Arm &amp; 7,200W Club Soundstage...
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. TOP BAR NAVIGATION (Strict 3-Zone Contract + Working Section IDs) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05090C]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 md:gap-8 px-4 py-3 md:px-12 md:py-4">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => scrollToSection('hero-section')}
            className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#E5B84B] transition-colors"
          >
            {VENDOR_CONFIG.companyName}
          </button>

          {/* Zone 2: 4 concise single-line navigation controls mapped to valid <section id="..."> */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-white/75"
          >
            <button
              type="button"
              data-testid="nav-package-builder"
              onClick={() => scrollToSection('quote-engine-section')}
              className="hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Package Builder
            </button>
            <button
              type="button"
              data-testid="nav-equipment-arsenal"
              onClick={() => scrollToSection('equipment-arsenal-section')}
              className="hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Equipment Arsenal
            </button>
            <button
              type="button"
              data-testid="nav-client-reviews"
              onClick={() => scrollToSection('verified-reviews-section')}
              className="hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Client Reviews
            </button>
            <button
              type="button"
              data-testid="replay-intro-btn"
              onClick={handleReplayIntro}
              className="text-[#E5B84B] hover:text-white underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ✦ Replay Intro
            </button>
          </nav>

          {/* Zone 3: Primary Action + Mobile Three-Line Navigation Button */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <MagneticButton
              variant="gold"
              onClick={() => scrollToSection('quote-engine-section')}
              testId="nav-lock-in-date-btn"
              className="px-3.5 py-2 text-xs whitespace-nowrap"
            >
              Lock In Date
            </MagneticButton>

            <button
              type="button"
              data-testid="mobile-menu-toggle-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg border border-white/15 bg-white/[0.04] text-white hover:border-[#E5B84B]/60 hover:text-[#E5B84B] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Three-Line Section Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Section Navigation"
            data-testid="mobile-nav-drawer"
            className="md:hidden border-t border-white/10 bg-[#05090C]/98 backdrop-blur-2xl px-4 py-4 space-y-2 shadow-[0_20px_40px_rgba(0,0,0,0.8)]"
          >
            <button
              type="button"
              data-testid="mobile-nav-hero"
              onClick={() => scrollToSection('hero-section')}
              className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium text-white/85 hover:bg-white/[0.06] hover:text-[#E5B84B] transition-colors cursor-pointer"
            >
              <span>00. VIP Showcase Overview</span>
              <ArrowUpRight className="w-4 h-4 text-white/40" />
            </button>
            <button
              type="button"
              data-testid="mobile-nav-package-builder"
              onClick={() => scrollToSection('quote-engine-section')}
              className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium text-white/85 hover:bg-white/[0.06] hover:text-[#E5B84B] transition-colors cursor-pointer"
            >
              <span>01. Package Builder &amp; Calculator</span>
              <ArrowUpRight className="w-4 h-4 text-[#E5B84B]" />
            </button>
            <button
              type="button"
              data-testid="mobile-nav-equipment-arsenal"
              onClick={() => scrollToSection('equipment-arsenal-section')}
              className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium text-white/85 hover:bg-white/[0.06] hover:text-[#E5B84B] transition-colors cursor-pointer"
            >
              <span>02. 360 &amp; DJ Equipment Arsenal</span>
              <ArrowUpRight className="w-4 h-4 text-white/40" />
            </button>
            <button
              type="button"
              data-testid="mobile-nav-client-reviews"
              onClick={() => scrollToSection('verified-reviews-section')}
              className="w-full flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium text-white/85 hover:bg-white/[0.06] hover:text-[#E5B84B] transition-colors cursor-pointer"
            >
              <span>03. Verified Client Reviews</span>
              <ArrowUpRight className="w-4 h-4 text-white/40" />
            </button>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                data-testid="mobile-nav-replay-intro"
                onClick={handleReplayIntro}
                className="flex-1 rounded-xl border border-[#E5B84B]/35 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-[#E5B84B] hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                ✦ Replay Intro
              </button>
              <button
                type="button"
                data-testid="mobile-nav-whatsapp-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleMobileBarDispatch();
                }}
                className="flex-1 rounded-xl bg-[#E5B84B] px-3.5 py-2.5 text-xs font-bold text-[#05090C] shadow-[0_0_20px_rgba(229,184,75,0.35)] transition-transform active:scale-95 cursor-pointer"
              >
                WhatsApp Quote ({formatCurrency(mobileBarAnimatedTotal)})
              </button>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* 3. CINEMATIC VIDEO HERO WITH MOBILE CONTRAST SCRIM & COMPACT MOBILE RHYTHM */}
        <section
          id="hero-section"
          className="relative flex flex-col justify-between overflow-hidden border-b border-white/10 scroll-mt-16"
        >
          {/* Looping Video + High-Res Poster Backdrop with Scroll-Scrub */}
          <div
            ref={heroVideoWrapperRef}
            className="absolute inset-0 pointer-events-none will-change-transform"
          >
            <img
              src={VENDOR_CONFIG.mediaUrls.heroPosterUrl}
              alt="Apex 360 & Sound luxury wedding and VIP nightclub stage in Dallas"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <video
              autoPlay
              loop
              muted
              playsInline
              poster={VENDOR_CONFIG.mediaUrls.heroPosterUrl}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55 mix-blend-lighten"
            >
              <source src={VENDOR_CONFIG.mediaUrls.heroVideoUrl} type="video/mp4" />
            </video>
            {/* Deep Mobile Hero Contrast Scrim (Mandate #2) */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#05090C] via-[#05090C]/60 to-transparent" />
            <div className="absolute inset-0 bg-[#05090C]/55 md:bg-[#05090C]/45" />

            {/* Layer 2: Ambient Breathing Club LED Orbs behind Hero */}
            <div
              aria-hidden="true"
              className="absolute top-8 left-1/4 w-72 h-72 md:w-[520px] md:h-[520px] rounded-full blur-3xl animate-club-led"
              style={{
                background:
                  'radial-gradient(circle, rgba(229, 184, 75, 0.26) 0%, rgba(56, 189, 248, 0.1) 55%, transparent 75%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute bottom-12 right-1/4 w-64 h-64 md:w-[440px] md:h-[440px] rounded-full blur-3xl animate-club-led-delayed"
              style={{
                background:
                  'radial-gradient(circle, rgba(56, 189, 248, 0.22) 0%, rgba(229, 184, 75, 0.08) 55%, transparent 75%)',
              }}
            />
          </div>

          {/* Hero Foreground Content (py-12 px-4 md:py-24 md:px-12) */}
          <div className="relative z-10 max-w-7xl mx-auto w-full py-12 px-4 md:py-24 md:px-12">
            <RevealBlock className="max-w-3xl space-y-5 md:space-y-6">
              {/* Quiet Unboxed Metadata Line */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#E5B84B] tracking-wide animate-float">
                <span>{VENDOR_CONFIG.city}</span>
                <span aria-hidden="true">·</span>
                <span>40&quot; Motorized 360 Cinema Rig</span>
                <span aria-hidden="true">·</span>
                <span>Pioneer CDJ-3000 Soundstage</span>
              </div>

              {/* Mobile-Scaled Headline: text-[2.5rem] leading-[1.1] on mobile */}
              <h1
                key={heroRevealKey}
                className="text-[2.5rem] leading-[1.1] sm:text-6xl lg:text-[64px] lg:leading-[1.06] font-bold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                <span className="inline-block overflow-hidden mr-2.5 sm:mr-3">
                  <span className="inline-block word-rise-1">Elevate</span>
                </span>
                <span className="inline-block overflow-hidden mr-2.5 sm:mr-3">
                  <span className="inline-block word-rise-2">Your</span>
                </span>
                <span className="inline-block overflow-hidden">
                  <span className="inline-block word-rise-3 font-display-serif italic font-normal text-[#E5B84B]">
                    Event.
                  </span>
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-white/85 leading-relaxed max-w-2xl">
                We engineer celebrity-caliber 360 slow-motion video activations and concert-grade open-format DJ sets for Dallas &amp; Fort Worth’s most exclusive weddings, galas, and private estates.
              </p>

              {/* Primary Magnetic CTA + Secondary Navigation Triggers */}
              <div className="pt-1 flex flex-wrap items-center gap-3 sm:gap-4">
                <MagneticButton
                  variant="gold"
                  onClick={() => scrollToSection('quote-engine-section')}
                  testId="hero-build-package-btn"
                >
                  <span>Build Your Event Package</span>
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>

                <MagneticButton
                  variant="glass"
                  onClick={() => scrollToSection('equipment-arsenal-section')}
                  testId="hero-inspect-arsenal-btn"
                >
                  <span>Inspect Equipment Arsenal</span>
                </MagneticButton>

                <button
                  type="button"
                  onClick={handleReplayIntro}
                  className="md:hidden px-3.5 py-3 rounded-lg text-xs font-medium text-[#E5B84B] border border-[#E5B84B]/30 bg-white/[0.03] cursor-pointer whitespace-nowrap shrink-0"
                >
                  ✦ Replay Intro
                </button>
              </div>
            </RevealBlock>

            {/* Full-Width 4-Column Quantitative Proof Bar with Staggered Scroll Reveal */}
            <div className="mt-10 pt-6 md:mt-14 md:pt-8 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {HERO_KPI_ITEMS.map((item, index) => (
                <RevealBlock key={item.metric} delayMs={index * 150}>
                  <div
                    className={`text-xl sm:text-3xl font-bold tabular-nums ${
                      item.accent ? 'text-[#E5B84B]' : 'text-white'
                    }`}
                  >
                    {item.metric}
                  </div>
                  <div className="text-xs text-white/65 mt-1">{item.detail}</div>
                </RevealBlock>
              ))}
            </div>
          </div>

          {/* 4. INFINITE KINETIC MARQUEE (Continuous Linear CSS Translation) */}
          <div className="relative z-10 border-t border-white/10 bg-[#05090C]/95 py-3 overflow-hidden select-none">
            <div className="marquee-track-left text-xs font-semibold tracking-widest text-white/80">
              {[0, 1, 2, 3].map((copyIdx) => (
                <div key={copyIdx} className="flex items-center gap-6 pr-6 whitespace-nowrap">
                  <span>LUXURY 360 BOOTH</span>
                  <span className="text-[#E5B84B]">·</span>
                  <span>HIGH-ENERGY DJ</span>
                  <span className="text-[#38BDF8]">·</span>
                  <span>DALLAS &amp; FORT WORTH</span>
                  <span className="text-[#E5B84B]">·</span>
                  <span>CORPORATE ACTIVATIONS</span>
                  <span className="text-[#38BDF8]">·</span>
                  <span>VIP WEDDINGS</span>
                  <span className="text-[#E5B84B]">·</span>
                </div>
              ))}
            </div>
            <div className="marquee-track-right text-[11px] font-medium tracking-widest text-white/40 mt-1.5">
              {[0, 1, 2, 3].map((copyIdx) => (
                <div key={copyIdx} className="flex items-center gap-6 pr-6 whitespace-nowrap">
                  <span>PIONEER CDJ-3000 NEXUS</span>
                  <span>·</span>
                  <span>INDOOR COLD SPARK FOUNTAINS</span>
                  <span>·</span>
                  <span>4K CUSTOM MOTION OVERLAYS</span>
                  <span>·</span>
                  <span>DMX-512 MOVING HEAD BEAMS</span>
                  <span>·</span>
                  <span>INSTANT AIRDROP &amp; SMS GALLERY</span>
                  <span>·</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. THE CORE CONVERSION ENGINE: <EventQuoteEngine /> (py-12 px-4 md:py-24 md:px-12) */}
        <section
          id="quote-engine-section"
          className="relative py-12 px-4 md:py-24 md:px-12 max-w-7xl mx-auto scroll-mt-16"
        >
          <RevealBlock className="max-w-3xl mb-8 md:mb-12 space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-[#E5B84B] font-medium animate-float">
              <span>01. Real-Time Interactive Configurator</span>
              <span aria-hidden="true">·</span>
              <span>Instant WhatsApp Dispatch</span>
            </div>
            <h2
              className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Build Your{' '}
              <span className="font-display-serif italic font-normal text-[#E5B84B]">
                Event Package.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-white/65 leading-relaxed">
              Configure your exact performance hours and VIP stage effects below. Every quote includes two uniformed production technicians, full insured delivery in {VENDOR_CONFIG.city}, and direct 1-click WhatsApp confirmation.
            </p>
          </RevealBlock>

          <EventQuoteEngine
            config={VENDOR_CONFIG}
            onDispatchQuote={handleDispatchQuote}
            onQuoteChange={setLiveQuote}
          />
        </section>

        {/* 6. TRUST & AUTHORITY MODULE 1: THE 360 / DJ EQUIPMENT ARSENAL */}
        <section
          id="equipment-arsenal-section"
          className="py-12 px-4 md:py-24 md:px-12 border-t border-white/10 bg-white/[0.01] scroll-mt-16"
        >
          <div className="max-w-7xl mx-auto">
            <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-4">
              <div className="max-w-2xl space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-[#38BDF8] font-medium animate-float">
                  <span>02. Hardware &amp; Acoustic Engineering</span>
                  <span aria-hidden="true">·</span>
                  <span>Zero Exposed Cabling</span>
                </div>
                <h2
                  className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
                  style={{ textWrap: 'balance' }}
                >
                  The 360 &amp; DJ{' '}
                  <span className="font-display-serif italic font-normal text-[#E5B84B]">
                    Equipment Arsenal.
                  </span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-white/60 max-w-md">
                Hover any rig below to experience our 3D stage perspective and radial spotlight inspection, or tap &ldquo;Select&rdquo; to jump straight to the package builder.
              </p>
            </RevealBlock>

            {/* Sleek Mobile Bento Grid: grid-cols-1 gap-4 md:grid-cols-3 */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {EQUIPMENT_ARSENAL.map((gear, index) => (
                <EquipmentBentoCard
                  key={gear.id}
                  gear={gear}
                  index={index}
                  isSelected={activeGearId === gear.id}
                  onSelect={setActiveGearId}
                  onConfigureWithGear={() => scrollToSection('quote-engine-section')}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 7. TRUST & AUTHORITY MODULE 2: VERIFIED CLIENT TRUST WALL */}
        <section
          id="verified-reviews-section"
          className="py-12 px-4 md:py-24 md:px-12 border-t border-white/10 max-w-7xl mx-auto scroll-mt-16"
        >
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-[#E5B84B] font-medium animate-float">
                <span>03. Verified Client Proof</span>
                <span aria-hidden="true">·</span>
                <span>Google 5.0 ★ &amp; The Knot Best of Weddings</span>
              </div>
              <h2
                className="text-2xl sm:text-4xl font-bold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Trusted by Luxury Brides &amp;{' '}
                <span className="font-display-serif italic font-normal text-[#E5B84B]">
                  Fortune 500 Galas.
                </span>
              </h2>
            </div>

            {/* Interactive Review Category Filter */}
            <div
              role="group"
              aria-label="Filter Client Reviews"
              className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/10 self-start max-w-full overflow-x-auto"
            >
              {(['All', 'Wedding', 'Corporate', 'Private Party'] as const).map((cat) => {
                const active = reviewFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setReviewFilter(cat)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#E5B84B] text-[#05090C]'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </RevealBlock>

          {/* Sleek Mobile Trust Wall Grid: grid-cols-1 gap-4 md:grid-cols-3 with p-5 mobile padding */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {filteredReviews.map((review, index) => (
              <RevealBlock key={review.id} delayMs={index * 150} className="h-full">
                <article className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-7 flex flex-col justify-between space-y-4 hover:border-white/25 transition-colors">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-xs text-white/55">
                      <span className="text-[#E5B84B] font-medium">{review.source}</span>
                      <span>{review.date}</span>
                    </div>

                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-white/10 space-y-1.5">
                    <div className="text-xs font-medium text-[#38BDF8] tabular-nums">
                      Outcome: {review.metricOutcome}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {review.clientName}
                      </div>
                      <div className="text-xs text-white/50">
                        {review.roleOrEvent} · {review.organizationOrVenue}
                      </div>
                    </div>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>

          {/* Bottom Conversion Banner */}
          <div className="mt-10 md:mt-16 transition-all duration-700">
            <div
              data-testid="bottom-conversion-banner"
              style={{
                backgroundImage:
                  'radial-gradient(520px circle at 88% 20%, rgba(229, 184, 75, 0.16), transparent 65%), radial-gradient(420px circle at 12% 85%, rgba(56, 189, 248, 0.1), transparent 65%)',
              }}
              className="relative overflow-hidden rounded-2xl border border-[#E5B84B]/40 bg-[#080E14]/95 p-6 sm:p-10 shadow-[0_0_45px_rgba(229,184,75,0.12)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
            >
              <div className="space-y-2.5 max-w-xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5B84B] font-semibold tracking-wide">
                  <span>2026 &amp; 2027 Peak Saturday Dates Filling Fast</span>
                  <span aria-hidden="true" className="text-white/30">·</span>
                  <span className="text-[#38BDF8] tabular-nums">
                    Current Build: {formatCurrency(mobileBarAnimatedTotal)} ({liveQuote.hours} Hrs)
                  </span>
                </div>
                <h3
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
                  style={{ textWrap: 'balance' }}
                >
                  Ready to lock in your custom{' '}
                  <span className="font-display-serif italic font-normal text-[#E5B84B]">
                    360 Booth &amp; DJ
                  </span>{' '}
                  production?
                </h3>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  Dispatch your current {liveQuote.eventType.toLowerCase()} package directly to our {VENDOR_CONFIG.city} production desk via WhatsApp, or fine-tune your hours and VIP add-ons above.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
                <MagneticButton
                  variant="gold"
                  onClick={handleMobileBarDispatch}
                  testId="bottom-cta-whatsapp-btn"
                  className="w-full sm:w-auto justify-center py-3.5 px-6 text-sm"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Lock In Quote via WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </MagneticButton>

                <MagneticButton
                  variant="glass"
                  onClick={() => scrollToSection('quote-engine-section')}
                  testId="bottom-cta-scroll-btn"
                  className="w-full sm:w-auto justify-center py-3.5 px-5 text-xs sm:text-sm"
                >
                  <span>Customize Package</span>
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. QUIET LUXURY FOOTER */}
      <footer className="border-t border-white/10 bg-[#05090C] py-10 px-4 md:py-12 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-white/50">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => scrollToSection('hero-section')}
              className="text-sm font-bold text-white hover:text-[#E5B84B] transition-colors cursor-pointer"
            >
              {VENDOR_CONFIG.companyName}
            </button>
            <div>
              {VENDOR_CONFIG.city} · Fully Insured $2M Venue Liability · Direct WhatsApp Concierge
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('quote-engine-section')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Package Calculator
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('equipment-arsenal-section')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Equipment Specs
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('verified-reviews-section')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Reviews
            </button>
            <button
              type="button"
              onClick={handleReplayIntro}
              className="text-[#E5B84B] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              ✦ Replay Intro
            </button>
          </div>
        </div>
      </footer>

      {/* 9. STICKY MOBILE WHATSAPP BOTTOM BAR (Mandate #3: md:hidden) */}
      <div
        data-testid="sticky-mobile-whatsapp-bar"
        className="fixed bottom-0 inset-x-0 z-50 bg-[#05090C]/95 backdrop-blur-xl border-t border-white/10 px-4 py-3 pb-safe flex justify-between items-center md:hidden"
      >
        <div>
          <div className="text-[11px] text-white/55 leading-tight">
            {liveQuote.eventType} · {liveQuote.hours} Hrs
          </div>
          <div
            data-testid="mobile-bar-estimated-total"
            className="text-base font-bold text-white tabular-nums tracking-tight"
          >
            {formatCurrency(mobileBarAnimatedTotal)}{' '}
            <span className="text-xs font-normal text-[#E5B84B]">Estimated</span>
          </div>
        </div>

        <button
          type="button"
          data-testid="mobile-bar-lock-date-btn"
          onClick={handleMobileBarDispatch}
          className="rounded-lg bg-[#E5B84B] px-4 py-2.5 text-xs font-bold text-[#05090C] shadow-[0_0_20px_rgba(229,184,75,0.4)] active:scale-95 transition-transform whitespace-nowrap shrink-0 cursor-pointer"
        >
          Lock In Date ↗
        </button>
      </div>

      {/* 10. 1-CLICK WHATSAPP DISPATCH DRAWER / MODAL */}
      {dispatchModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-dispatch-title"
          data-testid="whatsapp-dispatch-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <div className="relative w-full max-w-lg rounded-2xl border border-[#E5B84B]/40 bg-[#080E14] p-5 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#E5B84B]">
                  1-Click WhatsApp Dispatch Triggered
                </div>
                <h3
                  id="whatsapp-dispatch-title"
                  className="text-lg sm:text-xl font-bold text-white mt-1"
                >
                  Dispatch Quote to {VENDOR_CONFIG.companyName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close WhatsApp Dispatch Dialog"
                onClick={() => setDispatchModal(null)}
                className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/60 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>Formatted WhatsApp Payload</span>
                <span className="tabular-nums text-[#E5B84B] font-semibold">
                  Est. Total: {formatCurrency(dispatchModal.estimatedTotal)}
                </span>
              </div>
              <pre
                data-testid="whatsapp-payload-preview"
                className="text-xs text-white/85 whitespace-pre-wrap font-ui-sans leading-relaxed max-h-48 overflow-y-auto"
              >
                {dispatchModal.message}
              </pre>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <MagneticButton
                variant="gold"
                onClick={handleOpenWhatsAppWindow}
                testId="whatsapp-external-link"
                className="flex-1 py-3.5 text-sm"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Send via WhatsApp Now</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </MagneticButton>

              <button
                type="button"
                onClick={handleCopyDispatchText}
                data-testid="copy-whatsapp-payload-btn"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3.5 text-xs font-medium text-white hover:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedDispatch ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Copied to Clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Quote Text</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
