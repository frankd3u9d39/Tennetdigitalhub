import type { Ionicons } from "@expo/vector-icons";
import { formatNaira } from "./format";
import type { Tone } from "./theme";

export type ServiceGroup = "nin" | "bvn" | "business" | "bills";

export interface Service {
  id: string;
  group: ServiceGroup;
  title: string;
  /** Label under the icon on Home. */
  short: string;
  desc: string;
  price?: number;
  /** The price is the cheapest option, not the only one. */
  from?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  href: string;
  tone: Tone;
}

/** Every service in the app. Home, Verify, Bills, search and the service headers all read from here. */
export const SERVICES = [
  { id: "nin-lookup", group: "nin", title: "NIN verification", short: "Verify NIN", desc: "Confirm a NIN against the national registry", price: 250, icon: "finger-print-outline", href: "/service/lookup?type=nin", tone: "orange" },
  { id: "bvn-lookup", group: "bvn", title: "BVN verification", short: "Verify BVN", desc: "Match a BVN and pull enrolment details", price: 250, icon: "shield-checkmark-outline", href: "/service/lookup?type=bvn", tone: "sky" },
  { id: "airtime", group: "bills", title: "Airtime", short: "Airtime", desc: "Top up any Nigerian network", icon: "phone-portrait-outline", href: "/service/airtime", tone: "pink" },
  { id: "data", group: "bills", title: "Data", short: "Data", desc: "Buy data bundles", icon: "wifi-outline", href: "/service/data", tone: "mint" },
  { id: "nin-slip", group: "nin", title: "NIN slip (PDF)", short: "NIN slip", desc: "Generate an official NIN slip", price: 300, from: true, icon: "document-text-outline", href: "/service/slip?type=nin", tone: "lilac" },
  { id: "bvn-slip", group: "bvn", title: "BVN slip (PDF)", short: "BVN slip", desc: "Generate an official BVN slip", price: 300, from: true, icon: "document-text-outline", href: "/service/slip?type=bvn", tone: "orange" },
  { id: "electricity", group: "bills", title: "Electricity", short: "Electricity", desc: "Pay prepaid or postpaid meters", icon: "flash-outline", href: "/service/electricity", tone: "sky" },
  { id: "cable", group: "bills", title: "Cable TV", short: "Cable TV", desc: "DStv, GOtv and StarTimes", icon: "tv-outline", href: "/service/cable", tone: "pink" },
  { id: "nin-phone", group: "nin", title: "NIN phone search", short: "NIN by phone", desc: "Find a NIN from a registered phone number", price: 350, icon: "call-outline", href: "/service/retrieval?type=nin_phone", tone: "mint" },
  { id: "bvn-phone", group: "bvn", title: "BVN phone search", short: "BVN by phone", desc: "Recover a BVN from a registered phone number", price: 300, icon: "call-outline", href: "/service/retrieval?type=bvn_phone", tone: "lilac" },
  { id: "nin-tracking", group: "nin", title: "NIN by tracking ID", short: "NIN by track ID", desc: "Look up a NIN using its tracking ID", price: 350, icon: "barcode-outline", href: "/service/retrieval?type=nin_tracking", tone: "orange" },
  { id: "nin-demography", group: "nin", title: "NIN demography search", short: "NIN by name", desc: "Find a NIN by name, gender and date of birth", price: 400, icon: "people-outline", href: "/service/demography", tone: "sky" },
  { id: "exam", group: "bills", title: "Exam PINs", short: "Exam PINs", desc: "WAEC, NECO and NABTEB", price: 1500, from: true, icon: "school-outline", href: "/service/exam", tone: "orange" },
  { id: "nin-validation", group: "nin", title: "NIN validation", short: "Validate NIN", desc: "Check a NIN and date of birth against the register", price: 6500, icon: "checkmark-done-outline", href: "/service/nin-modification?type=validation", tone: "mint" },
  { id: "nin-modification", group: "nin", title: "NIN modification", short: "Modify NIN", desc: "Correct a name, phone number or address", price: 17500, icon: "create-outline", href: "/service/nin-modification", tone: "lilac" },
  { id: "nin-track", group: "nin", title: "Track a NIN order", short: "Track order", desc: "Check a modification or validation order", icon: "locate-outline", href: "/service/nin-track", tone: "orange" },
  { id: "cac", group: "business", title: "CAC registration", short: "Register CAC", desc: "Register a business, company or NGO", price: 18000, from: true, icon: "business-outline", href: "/service/cac", tone: "sky" },
] as const satisfies readonly Service[];

export type ServiceId = (typeof SERVICES)[number]["id"];

export function getService(id: ServiceId): Service {
  return SERVICES.find((s) => s.id === id)!;
}

export function servicesIn(group: ServiceGroup): Service[] {
  return SERVICES.filter((s) => s.group === group);
}

/** "₦250", "From ₦300", or null when the customer sets the amount. */
export function priceLabel(s: Service): string | null {
  if (s.price === undefined) return null;
  return s.from ? `From ${formatNaira(s.price)}` : formatNaira(s.price);
}

/** Every word typed has to appear somewhere in the service's title or description. */
export function searchServices(query: string): Service[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return SERVICES.filter((s) => {
    const text = `${s.title} ${s.short} ${s.desc}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
