import "server-only";
import { CAC_PRICING } from "./cac-orders";
import { EXAM_PRICES } from "./exam-orders";
import { MODIFICATION_PRICING } from "./modifications";
import { DEFAULT_PRICING, type PricingSettings } from "./pricing";
import { RETRIEVAL_CONFIG } from "./retrieval";
import { getSettings } from "./settings";

export interface PriceGroup {
  group: string;
  items: { name: string; price: string; unit: string }[];
}

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/** One price, or "From" the cheapest when the options differ. */
function priceOrFrom(...prices: number[]) {
  const low = Math.min(...prices);
  return prices.every((p) => p === low) ? naira(low) : `From ${naira(low)}`;
}

async function loadPricing(): Promise<PricingSettings> {
  try {
    return (await getSettings()).pricing;
  } catch (err) {
    // A build must not fail because the database is out of reach; the page refreshes itself soon after. On the running
    // site, let the error through: Next.js then keeps serving the last page that had the right prices.
    if (process.env.NEXT_PHASE === "phase-production-build") return DEFAULT_PRICING;
    throw err;
  }
}

/** The public price list, built from the same prices the server charges, so the two can't disagree. */
export async function getPublicPrices(): Promise<PriceGroup[]> {
  const { identity, slips, markup } = await loadPricing();
  const hasBillFee = [markup.electricity, markup.cable].some((m) => m.percent > 0 || m.flat > 0);

  return [
    {
      group: "Identity & Verification",
      items: [
        { name: "NIN Verification", price: naira(identity.nin), unit: "per lookup" },
        { name: "BVN Verification", price: naira(identity.bvn), unit: "per lookup" },
        { name: "Standard PDF Slip", price: priceOrFrom(slips.nin.standard, slips.bvn.standard), unit: "per slip" },
        { name: "Premium PDF Slip", price: priceOrFrom(slips.nin.premium, slips.bvn.premium), unit: "per slip" },
      ],
    },
    {
      group: "Retrieval & Modification",
      items: [
        { name: "BVN Phone Search (Retrieval)", price: naira(RETRIEVAL_CONFIG.bvn_phone.price), unit: "per lookup" },
        { name: "NIN Phone Search (Retrieval)", price: naira(RETRIEVAL_CONFIG.nin_phone.price), unit: "per lookup" },
        { name: "NIN Live Validation", price: naira(MODIFICATION_PRICING.nin_validation.price), unit: "per record" },
        {
          name: "NIN Name / Phone / Address Update",
          price: priceOrFrom(
            MODIFICATION_PRICING.nin_name_modification.price,
            MODIFICATION_PRICING.nin_phone_modification.price,
            MODIFICATION_PRICING.nin_address_modification.price
          ),
          unit: "per order",
        },
      ],
    },
    {
      group: "CAC Business Registrations",
      items: [
        { name: "CAC Business Name Registration", price: naira(CAC_PRICING.business_name.price), unit: "per filing" },
        { name: "CAC Company (1M Share LTD)", price: naira(CAC_PRICING.company_1m.price), unit: "per filing" },
        { name: "CAC NGO / Incorporated Trustees", price: naira(CAC_PRICING.ngo.price), unit: "per filing" },
      ],
    },
    {
      group: "Telecom, Bills & Exam PINs",
      items: [
        { name: "Airtime & SME Data", price: "From ₦50", unit: "all networks" },
        {
          name: "Electricity & Cable TV Subscriptions",
          price: "Standard tariff",
          unit: hasBillFee ? "plus a small service fee" : "zero surcharge",
        },
        { name: "WAEC Result Checker PIN", price: naira(EXAM_PRICES[1].price), unit: "per PIN" },
        { name: "NECO / NABTEB Result Token", price: priceOrFrom(EXAM_PRICES[2].price, EXAM_PRICES[3].price), unit: "per token" },
      ],
    },
  ];
}
