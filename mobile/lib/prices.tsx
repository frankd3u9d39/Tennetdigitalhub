import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import { api } from "./api";
import { useAuth } from "./auth";
import { formatNaira } from "./format";
import type { ServiceId } from "./services";

interface Markup { percent: number; flat: number }
interface SlipPrices { standard: number; premium: number }

/** The customer prices returned by /api/prices. */
export interface Prices {
  identity: { nin: number; bvn: number };
  slips: { nin: SlipPrices; bvn: SlipPrices };
  markup: { airtime: Markup; data: Markup; electricity: Markup; cable: Markup };
  retrieval: { bvn_phone: number; nin_phone: number; nin_tracking: number; nin_demography: number };
  modification: {
    nin_validation: number;
    nin_name_modification: number;
    nin_phone_modification: number;
    nin_address_modification: number;
  };
  cac: { business_name: number; company_1m: number; ngo: number };
  exam: { 1: number; 2: number; 3: number };
}

// Shown only until the server answers. Where an admin can change the price, the server refuses an order whose price
// doesn't match the one shown, so a stale value here can't overcharge anyone.
const FALLBACK: Prices = {
  identity: { nin: 250, bvn: 250 },
  slips: { nin: { standard: 300, premium: 350 }, bvn: { standard: 300, premium: 350 } },
  markup: {
    airtime: { percent: 0, flat: 0 },
    data: { percent: 0, flat: 0 },
    electricity: { percent: 0, flat: 0 },
    cable: { percent: 0, flat: 0 },
  },
  retrieval: { bvn_phone: 300, nin_phone: 350, nin_tracking: 350, nin_demography: 400 },
  modification: { nin_validation: 6500, nin_name_modification: 17500, nin_phone_modification: 17500, nin_address_modification: 17500 },
  cac: { business_name: 18000, company_1m: 45000, ngo: 85000 },
  exam: { 1: 3900, 2: 1500, 3: 1500 },
};

/** Opening several screens in a row shouldn't ask the server each time. */
const FRESH_MS = 15_000;

const PricesContext = createContext<{ prices: Prices; refresh: (force?: boolean) => void }>({ prices: FALLBACK, refresh: () => {} });

export function PricesProvider({ children }: { children: ReactNode }) {
  const { session, needsCode } = useAuth();
  const userId = needsCode ? undefined : session?.user.id;
  const [prices, setPrices] = useState(FALLBACK);
  const checkedAt = useRef(0);

  const refresh = useCallback((force = false) => {
    if (!userId || (!force && Date.now() - checkedAt.current < FRESH_MS)) return;
    checkedAt.current = Date.now();
    api<Partial<Prices>>("/api/prices")
      .then((p) => setPrices((old) => ({ ...old, ...p })))
      .catch(() => { checkedAt.current = 0; }); // keep the last known prices and try again on the next screen
  }, [userId]);

  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener("change", (state) => { if (state === "active") refresh(); });
    return () => sub.remove();
  }, [refresh]);

  return <PricesContext.Provider value={{ prices, refresh }}>{children}</PricesContext.Provider>;
}

/** Live prices, checked again whenever a screen that shows them opens. */
export function usePrices(): Prices {
  const { prices, refresh } = useContext(PricesContext);
  useEffect(() => refresh(), [refresh]);
  return prices;
}

/** Call after a failed order: the server may have refused it because the price changed. */
export function useReloadPrices(): () => void {
  const { refresh } = useContext(PricesContext);
  return useCallback(() => refresh(true), [refresh]);
}

/** What a bill costs once the service fee is added. Same rounding as chargeFor() on the server. */
export function withFee(amount: number, { percent, flat }: Markup): number {
  const fee = Math.round(amount * percent) / 100 + flat;
  return Math.round((amount + Math.max(0, Math.ceil(fee - 1e-9))) * 100) / 100;
}

function pricesOf(id: ServiceId, p: Prices): number[] {
  switch (id) {
    case "nin-lookup": return [p.identity.nin];
    case "bvn-lookup": return [p.identity.bvn];
    case "nin-slip": return Object.values(p.slips.nin);
    case "bvn-slip": return Object.values(p.slips.bvn);
    case "nin-phone": return [p.retrieval.nin_phone];
    case "bvn-phone": return [p.retrieval.bvn_phone];
    case "nin-tracking": return [p.retrieval.nin_tracking];
    case "nin-demography": return [p.retrieval.nin_demography];
    case "nin-validation": return [p.modification.nin_validation];
    case "nin-modification":
      return [p.modification.nin_name_modification, p.modification.nin_phone_modification, p.modification.nin_address_modification];
    case "cac": return Object.values(p.cac);
    case "exam": return Object.values(p.exam);
    default: return []; // the customer sets the amount, or it's free
  }
}

/** "₦250", "From ₦300" when the options differ, or null when there is no set price. */
export function priceLabel(id: ServiceId, prices: Prices): string | null {
  const all = pricesOf(id, prices);
  if (all.length === 0) return null;
  const low = Math.min(...all);
  return all.every((n) => n === low) ? formatNaira(low) : `From ${formatNaira(low)}`;
}
