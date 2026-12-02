export type EventTypeId = 'Wedding' | 'Corporate' | 'Private Party';

export type AddOnId = 'coldSparks' | 'customOverlay' | 'fogMachine' | 'roamingPhoto';

export interface VendorConfig {
  companyName: string;
  city: string;
  baseHourlyRate: number;
  minimumHours: number;
  maximumHours: number;
  eventTypeMultipliers: Record<
    EventTypeId,
    { label: string; badge: string; basePackageFee: number }
  >;
  addOnPrices: Record<
    AddOnId,
    {
      id: AddOnId;
      title: string;
      price: number;
      subtitle: string;
      specs: string;
    }
  >;
  whatsappNumber: string;
  mediaUrls: {
    heroVideoUrl: string;
    heroPosterUrl: string;
    spinner360Url: string;
    pioneerDjUrl: string;
    lightingRigUrl: string;
  };
}

export interface QuoteInput {
  eventType: EventTypeId;
  hours: number;
  selectedAddOns: AddOnId[];
  eventDate: string;
  venueName: string;
  guestCount: string;
  clientName?: string;
}

export interface QuoteBreakdown {
  baseFee: number;
  hourlyTotal: number;
  addOnsTotal: number;
  estimatedTotal: number;
  selectedAddOnItems: Array<{ id: AddOnId; title: string; price: number }>;
}

export function calculateEventQuote(
  config: VendorConfig,
  input: Pick<QuoteInput, 'eventType' | 'hours' | 'selectedAddOns'>
): QuoteBreakdown {
  const clampedHours = Math.max(
    config.minimumHours,
    Math.min(config.maximumHours, Math.round(input.hours))
  );
  const eventMeta = config.eventTypeMultipliers[input.eventType] ?? {
    label: input.eventType,
    badge: 'VIP',
    basePackageFee: 300,
  };

  const baseFee = eventMeta.basePackageFee;
  const hourlyTotal = clampedHours * config.baseHourlyRate;

  const uniqueAddOns = Array.from(new Set(input.selectedAddOns));
  const selectedAddOnItems = uniqueAddOns
    .map((id) => config.addOnPrices[id])
    .filter(Boolean)
    .map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price,
    }));

  const addOnsTotal = selectedAddOnItems.reduce((sum, item) => sum + item.price, 0);
  const estimatedTotal = baseFee + hourlyTotal + addOnsTotal;

  return {
    baseFee,
    hourlyTotal,
    addOnsTotal,
    estimatedTotal,
    selectedAddOnItems,
  };
}

export function formatCurrency(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function buildWhatsAppDispatchMessage(
  config: VendorConfig,
  input: QuoteInput,
  breakdown: QuoteBreakdown
): string {
  const addOnsList =
    breakdown.selectedAddOnItems.length > 0
      ? breakdown.selectedAddOnItems
          .map((item) => `• ${item.title} (+${formatCurrency(item.price)})`)
          .join('\n')
      : '• None selected (Core 360 & Sound Package)';

  const dateText = input.eventDate.trim() || 'TBD (Flexible Date)';
  const venueText = input.venueName.trim() || `${config.city} Luxury Venue (TBD)`;
  const guestText = input.guestCount.trim() || '150+ VIP Guests';
  const clientLine = input.clientName?.trim() ? `Client: ${input.clientName.trim()}\n` : '';

  return [
    `✦ *${config.companyName.toUpperCase()} — VIP BOOKING DISPATCH*`,
    `----------------------------------`,
    `${clientLine}Event Type: *${input.eventType}*`,
    `Target Date: *${dateText}*`,
    `Venue / Location: *${venueText}*`,
    `Est. Attendance: *${guestText}*`,
    `Performance Duration: *${input.hours} Hours*`,
    ``,
    `*Production Add-Ons:*`,
    addOnsList,
    ``,
    `*Estimated Production Total: ${formatCurrency(breakdown.estimatedTotal)}*`,
    `_(Includes ${formatCurrency(breakdown.hourlyTotal)} for ${input.hours} hrs @ ${formatCurrency(
      config.baseHourlyRate
    )}/hr + ${formatCurrency(breakdown.baseFee)} ${input.eventType} production staging)_`,
    ``,
    `Please confirm date availability and lock in this custom quote.`,
  ].join('\n');
}

export function buildWhatsAppDispatchUrl(
  config: VendorConfig,
  input: QuoteInput,
  breakdown: QuoteBreakdown
): string {
  const cleanPhone = config.whatsappNumber.replace(/[^0-9]/g, '');
  const message = buildWhatsAppDispatchMessage(config, input, breakdown);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
