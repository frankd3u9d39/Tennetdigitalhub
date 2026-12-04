import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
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
          <Pressable
            key={o.network}
            onPress={() => onSelect(o)}
            style={{
              paddingVertical: 9,
              paddingHorizontal: 14,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: on ? theme.accent : theme.border,
              backgroundColor: on ? theme.accentSoft : theme.surfaceRaised,
            }}
          >
            <Text style={{ color: on ? theme.accent : theme.ink, fontSize: 13.5, fontWeight: "600" }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
