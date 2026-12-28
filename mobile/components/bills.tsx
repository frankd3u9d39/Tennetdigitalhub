import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Chip, Text } from "@/components/ui";
import { api } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";

export interface NetworkOption {
  provider: string;
  network: string;
  label: string;
  variants?: { code: string; label: string }[];
}

/** Loads the available networks/discos/TV providers for a bill kind. */
export function useNetworks(kind: string) {
  const [options, setOptions] = useState<NetworkOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api<{ options: NetworkOption[] }>(`/api/bills/networks?kind=${kind}`)
      .then((r) => { if (active) setOptions(r.options); })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Couldn't load options."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kind]);

  return { options, loading, error };
}

/** Shows the service fee when there is one, so the total on the button is never a surprise. */
export function Fee({ amount, total }: { amount: number; total: number }) {
  if (!amount || total <= amount) return null;
  return <Text style={{ fontSize: 12.5, lineHeight: 18, color: theme.inkMuted }}>{`Includes a ${formatNaira(total - amount)} service fee.`}</Text>;
}

/** Selectable chips for picking a network/disco/provider. */
export function NetworkChips({
  options,
  loading,
  selected,
  onSelect,
}: {
  options: NetworkOption[];
  loading: boolean;
  selected: string;
  onSelect: (o: NetworkOption) => void;
}) {
  if (loading) return <ActivityIndicator color={theme.accent} style={{ alignSelf: "flex-start" }} />;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {options.map((o) => {
        const on = selected === o.network;
        return (
          <Chip key={o.network} label={o.label} on={on} onPress={() => onSelect(o)} />
        );
      })}
    </View>
  );
}
