/**
 * Generates a fully dynamic PipelineResult from free-form user input.
 * Parses quantity, discounts, service type, dietary restrictions, client name,
 * and constructs realistic line items every time — no two prompts produce the
 * same invoice.
 */
import type { PipelineResult } from '../hooks/usePipeline';

// ─── Helpers ────────────────────────────────────────────────────────────────

function lc(text: string) {
  return text.toLowerCase();
}

function randomId() {
  const yr = new Date().getFullYear();
  const seq = Math.floor(1000 + Math.random() * 8999);
  return `INV-${yr}-${seq}`;
}

function approvalCode() {
  return Math.random().toString(36).substring(2, 12).toUpperCase();
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

// ─── Quantity ────────────────────────────────────────────────────────────────

function extractQuantity(text: string): number {
  // Written numbers first
  const writtenMap: Record<string, number> = {
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6,
    'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'fifteen': 15,
    'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
    'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
    'hundred': 100, 'a hundred': 100, 'one hundred': 100,
    'two hundred': 200, 'three hundred': 300, 'five hundred': 500,
    'a thousand': 1000, 'one thousand': 1000,
  };
  for (const [word, val] of Object.entries(writtenMap)) {
    if (lc(text).includes(word)) return val;
  }

  // Numeric followed by a count noun
  const match = text.match(
    /(\d[\d,]*)\s*(people|guests?|persons?|attendees?|pax|seats?|covers?|heads?|participants?|delegates?|students?|employees?|staff|clients?|units?|items?|hours?|days?)/i,
  );
  if (match) return parseInt(match[1].replace(/,/g, ''), 10);

  // Any standalone number
  const nums = text.match(/\b(\d+)\b/g);
  if (nums) {
    const candidates = nums.map(Number).filter(n => n >= 2 && n <= 5000);
    if (candidates.length) return candidates[0];
  }

  return 50; // sensible default
}

// ─── Discount ────────────────────────────────────────────────────────────────

interface DiscountInfo {
  pct: number;
  label: string;
}

function extractDiscount(text: string): DiscountInfo | null {
  // Explicit percentage
  const explicitMatch = text.match(/(\d+)\s*%\s*(off|discount|reduction|rebate|concession)?/i);
  if (explicitMatch) {
    const pct = parseInt(explicitMatch[1], 10);
    if (pct > 0 && pct < 100) {
      return { pct, label: `${pct}% Negotiated Discount` };
    }
  }

  // Contextual keywords → infer a discount
  const t = lc(text);
  if (/charity|non[\s-]?profit|ngo|fund[\s-]?raiser|donation|volunteer|humanitarian/.test(t))
    return { pct: 15, label: 'Charity Organisation Discount' };
  if (/school|university|college|academy|student|education|campus/.test(t))
    return { pct: 12, label: 'Educational Institution Discount' };
  if (/startup|early[\s-]?stage|bootstrap/.test(t))
    return { pct: 10, label: 'Startup Partner Discount' };
  if (/bulk|wholesale|volume|large[\s-]?order/.test(t))
    return { pct: 10, label: 'Volume Order Discount' };
  if (/member|loyal|vip|premium|returning|repeat/.test(t))
    return { pct: 8, label: 'Loyalty Member Discount' };
  if (/government|public[\s-]?sector|municipal|council/.test(t))
    return { pct: 7, label: 'Government Sector Discount' };

  return null;
}

// ─── Client name ─────────────────────────────────────────────────────────────

function extractClient(text: string): string {
  // "for [Organisation]" or "on behalf of [Name]"
  const forMatch = text.match(/\b(?:for|on behalf of|ordered by|client[:\s]+)\s+([A-Z][a-zA-Z &,.']{2,50})/);
  if (forMatch) return forMatch[1].trim();

  // Org keywords
  const orgMatch = text.match(
    /([A-Z][a-zA-Z ]{2,40}(?:Foundation|Trust|Charity|Corp(?:oration)?|Inc|LLC|Ltd|Association|Society|Club|Institute|Group|Agency|School|Hospital|Church|Organisation|Organization))/,
  );
  if (orgMatch) return orgMatch[1].trim();

  // Context-based defaults
  const t = lc(text);
  if (/charity|fund[\s-]?raise/.test(t)) return 'Charitable Foundation';
  if (/wedding|bridal/.test(t)) return 'The Wedding Party';
  if (/corporate|business|company|office/.test(t)) return 'Corporate Client';
  if (/school|university|college/.test(t)) return 'Educational Institution';
  if (/conference|summit|convention/.test(t)) return 'Event Organiser';
  if (/birthday|anniversary/.test(t)) return 'Private Client';
  if (/government|council|municipal/.test(t)) return 'Government Department';

  return 'OmniAgent Client';
}

// ─── Service category & line items ───────────────────────────────────────────

interface LineItem {
  description: string;
  detail: string;
  qty: number;
  unitPrice: number;
  isCredit?: boolean;
  creditLabel?: string;
}

interface ServiceProfile {
  eventLabel: string;
  lineItems: (qty: number, dietary: string | null) => LineItem[];
  baseUnitPrice: number; // per unit / per person
}

function detectDietary(text: string): string | null {
  const t = lc(text);
  if (/gluten[\s-]?free/.test(t)) return 'Gluten-Free';
  if (/vegan/.test(t)) return 'Vegan';
  if (/vegetarian/.test(t)) return 'Vegetarian';
  if (/halal/.test(t)) return 'Halal';
  if (/kosher/.test(t)) return 'Kosher';
  if (/dairy[\s-]?free/.test(t)) return 'Dairy-Free';
  if (/nut[\s-]?free|allergy/.test(t)) return 'Allergy-Safe';
  return null;
}

function getServiceProfile(text: string): ServiceProfile {
  const t = lc(text);

  if (/wedding|bridal|bride|groom|reception|ceremony/.test(t)) {
    return {
      eventLabel: 'Wedding Reception & Ceremony',
      baseUnitPrice: 85,
      lineItems: (qty, dietary) => [
        { description: 'Wedding Reception Catering', detail: `${qty} guests × $85.00 per head`, qty, unitPrice: 85 },
        { description: 'Floral Arrangements & Decor', detail: 'Full venue dressing package', qty: 1, unitPrice: 1200 },
        { description: 'Wedding Cake — 5-Tier', detail: 'Custom design, feeds all guests', qty: 1, unitPrice: 650 },
        ...(dietary ? [{ description: `${dietary} Menu Supplement`, detail: 'Dietary-specific provisions', qty, unitPrice: 8 }] : []),
      ],
    };
  }

  if (/conference|summit|convention|symposium|expo|trade[\s-]?show/.test(t)) {
    return {
      eventLabel: 'Conference & Convention Services',
      baseUnitPrice: 45,
      lineItems: (qty, dietary) => [
        { description: 'Delegate Catering Package', detail: `${qty} delegates × $45.00 per head`, qty, unitPrice: 45 },
        { description: 'AV Equipment & Tech Setup', detail: 'Projectors, mics, live-stream rig', qty: 1, unitPrice: 800 },
        { description: 'Venue & Staffing', detail: 'Full-day hire with 4 staff members', qty: 1, unitPrice: 1200 },
        ...(dietary ? [{ description: `${dietary} Catering Supplement`, detail: 'Separately prepared dietary options', qty, unitPrice: 6 }] : []),
      ],
    };
  }

  if (/seminar|workshop|training|class|course/.test(t)) {
    return {
      eventLabel: 'Workshop & Training Session',
      baseUnitPrice: 30,
      lineItems: (qty, dietary) => [
        { description: 'Participant Catering & Refreshments', detail: `${qty} participants × $30.00`, qty, unitPrice: 30 },
        { description: 'Training Materials & Handouts', detail: 'Printed workbooks & stationery', qty, unitPrice: 5 },
        { description: 'Room Hire & AV Support', detail: 'Half-day room rental', qty: 1, unitPrice: 400 },
        ...(dietary ? [{ description: `${dietary} Option`, detail: 'Dietary-specific meals', qty, unitPrice: 5 }] : []),
      ],
    };
  }

  if (/concert|gig|festival|show|performance|band|dj|music|entertainment/.test(t)) {
    return {
      eventLabel: 'Live Entertainment Event',
      baseUnitPrice: 12,
      lineItems: (qty, _dietary) => [
        { description: 'Venue Hire & Crowd Management', detail: `Capacity: ${qty} attendees`, qty: 1, unitPrice: qty * 8 },
        { description: 'Sound & Lighting Production', detail: 'Full PA rig, stage lighting, crew', qty: 1, unitPrice: 2200 },
        { description: 'Backstage Catering — Artists', detail: 'Rider-compliant provisions', qty: 1, unitPrice: 600 },
        { description: 'Security & Crowd Control', detail: `${Math.ceil(qty / 50)} security personnel`, qty: Math.ceil(qty / 50), unitPrice: 180 },
      ],
    };
  }

  if (/birthday|anniversary|celebration|party/.test(t)) {
    return {
      eventLabel: 'Private Celebration Event',
      baseUnitPrice: 35,
      lineItems: (qty, dietary) => [
        { description: 'Event Catering Service', detail: `${qty} guests × $35.00 per head`, qty, unitPrice: 35 },
        { description: 'Cake & Dessert Table', detail: 'Custom cake + 3-tier dessert display', qty: 1, unitPrice: 380 },
        { description: 'Decoration & Venue Styling', detail: 'Balloons, centrepieces, themed decor', qty: 1, unitPrice: 450 },
        ...(dietary ? [{ description: `${dietary} Menu Option`, detail: 'Separate dietary provisions', qty, unitPrice: 7 }] : []),
      ],
    };
  }

  if (/corporate|business|office|team[\s-]?build|away[\s-]?day|launch/.test(t)) {
    return {
      eventLabel: 'Corporate Business Event',
      baseUnitPrice: 55,
      lineItems: (qty, dietary) => [
        { description: 'Corporate Catering Package', detail: `${qty} attendees × $55.00 per head`, qty, unitPrice: 55 },
        { description: 'Branded Stationery & Materials', detail: 'Notebooks, pens, branded folders', qty, unitPrice: 12 },
        { description: 'AV & Presentation Setup', detail: 'Screen, projector, microphone system', qty: 1, unitPrice: 600 },
        ...(dietary ? [{ description: `${dietary} Dietary Package`, detail: 'Fully compliant dietary provisions', qty, unitPrice: 8 }] : []),
      ],
    };
  }

  if (/gala|banquet|fundraiser|award|ceremony|formal[\s-]?dinner/.test(t)) {
    return {
      eventLabel: 'Gala Dinner & Award Ceremony',
      baseUnitPrice: 75,
      lineItems: (qty, dietary) => [
        { description: 'Gala Dinner — 3-Course Menu', detail: `${qty} guests × $75.00 per head`, qty, unitPrice: 75 },
        { description: 'Table Settings & Centrepieces', detail: 'Premium linen, floral, silverware', qty: Math.ceil(qty / 10), unitPrice: 120 },
        { description: 'MC, AV & Stage Management', detail: 'Full production crew', qty: 1, unitPrice: 950 },
        ...(dietary ? [{ description: `${dietary} Premium Menu`, detail: 'Chef-crafted dietary option', qty, unitPrice: 10 }] : []),
      ],
    };
  }

  if (/school|university|college|graduation|prom/.test(t)) {
    return {
      eventLabel: 'Educational Institution Event',
      baseUnitPrice: 25,
      lineItems: (qty, dietary) => [
        { description: 'Student Catering Service', detail: `${qty} students × $25.00 per head`, qty, unitPrice: 25 },
        { description: 'Event Coordination & Staffing', detail: '2 coordinators for full event duration', qty: 1, unitPrice: 500 },
        { description: 'Venue Setup & Cleanup', detail: 'Pre/post event operations', qty: 1, unitPrice: 300 },
        ...(dietary ? [{ description: `${dietary} Meals`, detail: 'Allergy-safe provisions', qty: Math.ceil(qty * 0.15), unitPrice: 28 }] : []),
      ],
    };
  }

  if (/sport|tournament|match|game|competition|marathon|race|fitness/.test(t)) {
    return {
      eventLabel: 'Sports & Athletics Event',
      baseUnitPrice: 20,
      lineItems: (qty, _dietary) => [
        { description: 'Athlete Catering & Nutrition', detail: `${qty} athletes × $20.00`, qty, unitPrice: 20 },
        { description: 'Hydration & Recovery Stations', detail: '6 staffed stations across venue', qty: 6, unitPrice: 80 },
        { description: 'Venue Hire & Event Insurance', detail: 'Full venue + liability cover', qty: 1, unitPrice: Math.ceil(qty * 4) },
        { description: 'First-Aid Medical Team', detail: '2 qualified medics on site', qty: 1, unitPrice: 400 },
      ],
    };
  }

  if (/clean|janitorial|housekeep|sanitiz/.test(t)) {
    return {
      eventLabel: 'Professional Cleaning Services',
      baseUnitPrice: 40,
      lineItems: (qty, _dietary) => [
        { description: 'Deep Cleaning Service', detail: `${qty} areas / rooms cleaned`, qty, unitPrice: 40 },
        { description: 'Industrial Equipment Usage', detail: 'Steam cleaners, vacuums, etc.', qty: 1, unitPrice: 150 },
        { description: 'Cleaning Materials & Supplies', detail: 'Eco-certified products', qty: 1, unitPrice: 120 },
      ],
    };
  }

  if (/photo|video|film|cinema|shoot|media|broadcast/.test(t)) {
    return {
      eventLabel: 'Media Production Services',
      baseUnitPrice: 150,
      lineItems: (qty, _dietary) => [
        { description: 'Photography / Videography', detail: `${qty} hours of coverage`, qty, unitPrice: 150 },
        { description: 'Post-Production Editing', detail: 'Colour grading, cuts & delivery', qty: 1, unitPrice: qty * 50 },
        { description: 'Equipment Hire', detail: 'Cameras, lighting, gimbal rigs', qty: 1, unitPrice: 400 },
      ],
    };
  }

  if (/it|software|tech|develop|cloud|server|cyber|digital/.test(t)) {
    return {
      eventLabel: 'IT & Technology Services',
      baseUnitPrice: 120,
      lineItems: (qty, _dietary) => [
        { description: 'Technical Consulting', detail: `${qty} hours at $120/hr`, qty, unitPrice: 120 },
        { description: 'Software Licensing', detail: 'Annual seat licences', qty: Math.max(1, Math.ceil(qty / 10)), unitPrice: 200 },
        { description: 'Implementation & Support', detail: '30-day onboarding support', qty: 1, unitPrice: 800 },
      ],
    };
  }

  // Default — generic catering/event
  return {
    eventLabel: 'Professional Event Services',
    baseUnitPrice: 40,
    lineItems: (qty, dietary) => [
      { description: 'Event Service Package', detail: `${qty} people × $40.00 per head`, qty, unitPrice: 40 },
      { description: 'Setup, Staffing & Logistics', detail: 'On-site coordination team', qty: 1, unitPrice: Math.ceil(qty * 2.5) },
      ...(dietary ? [{ description: `${dietary} Special Requirements`, detail: 'Customised provisions', qty, unitPrice: 8 }] : []),
    ],
  };
}

// ─── Main generator ───────────────────────────────────────────────────────────

export function generateMockFromInput(userInput: string): PipelineResult {
  const text = userInput.trim() || 'General event service';

  const qty = extractQuantity(text);
  const discount = extractDiscount(text);
  const clientName = extractClient(text);
  const dietary = detectDietary(text);
  const profile = getServiceProfile(text);

  const rawItems = profile.lineItems(qty, dietary);

  // Compute subtotal from raw line items
  let subtotal = rawItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);

  const discountAmt = discount ? round2(subtotal * (discount.pct / 100)) : 0;
  const total = round2(subtotal - discountAmt);
  subtotal = round2(subtotal);

  return {
    invoiceNumber: randomId(),
    approvalCode: approvalCode(),
    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    client: clientName,
    event: profile.eventLabel,
    guests: qty,
    dietary: dietary ?? undefined,
    lineItems: rawItems.map(item => ({
      description: item.description,
      detail: item.detail,
      amount: round2(item.qty * item.unitPrice),
    })),
    subtotal,
    discountPct: discount?.pct ?? 0,
    discountLabel: discount?.label ?? null,
    discountAmount: discountAmt,
    total,
    status: 'APPROVED',
    _source: 'mock',
  };
}
