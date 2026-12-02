import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEventQuote,
  formatCurrency,
  buildWhatsAppDispatchMessage,
  buildWhatsAppDispatchUrl,
  type VendorConfig,
} from './quoteLogic';

const MOCK_VENDOR_CONFIG: VendorConfig = {
  companyName: 'Apex 360 & Sound',
  city: 'Dallas, TX',
  baseHourlyRate: 275,
  minimumHours: 2,
  maximumHours: 6,
  eventTypeMultipliers: {
    Wedding: {
      label: 'Wedding',
      badge: 'Bridal Concierge + White-Glove Setup',
      basePackageFee: 300,
    },
    Corporate: {
      label: 'Corporate',
      badge: 'Brand Activation + Analytics',
      basePackageFee: 300,
    },
    'Private Party': {
      label: 'Private Party',
      badge: 'Nightclub Sound + VIP Host',
      basePackageFee: 300,
    },
  },
  addOnPrices: {
    coldSparks: {
      id: 'coldSparks',
      title: 'Cold Spark Fountains',
      price: 250,
      subtitle: 'Twin DMX indoor-safe titanium spark fountains (12ft vertical projection)',
      specs: 'Dual 750W DMX-512 • Zero Smoke / Cold Touch',
    },
    customOverlay: {
      id: 'customOverlay',
      title: 'Custom Video Overlay & Branding',
      price: 75,
      subtitle: 'Bespoke motion-graphics frame, monogram, or corporate logo watermark',
      specs: '4K 60fps ProRes Alpha • Instant AirDrop / SMS',
    },
    fogMachine: {
      id: 'fogMachine',
      title: 'Fog/Cloud Machine',
      price: 150,
      subtitle: 'Low-lying dry-ice acoustic cloud blanket for first dances & drops',
      specs: '3000W Ultrasonic Chiller • Remains Ankle-Deep',
    },
    roamingPhoto: {
      id: 'roamingPhoto',
      title: 'Roaming iPad Photographer',
      price: 300,
      subtitle: 'Dedicated VIP crowd candids, GIFs, and instant digital gallery delivery',
      specs: 'Studio Ring-Light Rig • Live SMS Sharing Station',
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

test('calculateEventQuote calculates 2 hours baseline at $850', () => {
  const result = calculateEventQuote(MOCK_VENDOR_CONFIG, {
    eventType: 'Wedding',
    hours: 2,
    selectedAddOns: [],
  });
  assert.equal(result.baseFee, 300);
  assert.equal(result.hourlyTotal, 550);
  assert.equal(result.addOnsTotal, 0);
  assert.equal(result.estimatedTotal, 850);
});

test('calculateEventQuote adds Cold Spark Fountains (+$250) to reach $1,100', () => {
  const result = calculateEventQuote(MOCK_VENDOR_CONFIG, {
    eventType: 'Wedding',
    hours: 2,
    selectedAddOns: ['coldSparks'],
  });
  assert.equal(result.addOnsTotal, 250);
  assert.equal(result.estimatedTotal, 1100);
});

test('calculateEventQuote handles all 4 VIP add-ons and 6 hours duration accurately', () => {
  const result = calculateEventQuote(MOCK_VENDOR_CONFIG, {
    eventType: 'Corporate',
    hours: 6,
    selectedAddOns: ['coldSparks', 'customOverlay', 'fogMachine', 'roamingPhoto'],
  });
  assert.equal(result.hourlyTotal, 1650);
  assert.equal(result.addOnsTotal, 775);
  assert.equal(result.estimatedTotal, 2725);
});

test('buildWhatsAppDispatchMessage and buildWhatsAppDispatchUrl encode event details, venue, add-ons, and total', () => {
  const input = {
    eventType: 'Wedding' as const,
    hours: 4,
    selectedAddOns: ['coldSparks' as const, 'customOverlay' as const],
    eventDate: '2027-05-15',
    venueName: 'The Joule Hotel, Dallas',
    guestCount: '220',
    clientName: 'Victoria & Julian',
  };
  const breakdown = calculateEventQuote(MOCK_VENDOR_CONFIG, input);
  const msg = buildWhatsAppDispatchMessage(MOCK_VENDOR_CONFIG, input, breakdown);
  const url = buildWhatsAppDispatchUrl(MOCK_VENDOR_CONFIG, input, breakdown);

  assert.ok(msg.includes('APEX 360 & SOUND'));
  assert.ok(url.startsWith('https://wa.me/12145550199?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('The Joule Hotel, Dallas'));
  assert.ok(decoded.includes('2027-05-15'));
  assert.ok(decoded.includes('Cold Spark Fountains (+$250)'));
  assert.ok(decoded.includes('Custom Video Overlay & Branding (+$75)'));
  assert.ok(decoded.includes(formatCurrency(breakdown.estimatedTotal)));
});
