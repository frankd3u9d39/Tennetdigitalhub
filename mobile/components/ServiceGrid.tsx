import { useState } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, Chip, Text } from "@/components/ui";
import { SERVICES, type ServiceGroup } from "@/lib/services";
import { blocks, theme } from "@/lib/theme";

const FILTERS: { key: ServiceGroup | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "nin", label: "NIN" },
  { key: "bvn", label: "BVN" },
  { key: "bills", label: "Bills" },
  { key: "business", label: "CAC" },
];

/** Every service as an icon tile, four to a row, with quick filters. */
export function ServiceGrid() {
  const [filter, setFilter] = useState<ServiceGroup | "all">("all");
  const shown = SERVICES.filter((s) => filter === "all" || s.group === filter);

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {FILTERS.map((f) => <Chip key={f.key} grow label={f.label} on={filter === f.key} onPress={() => setFilter(f.key)} />)}
      </View>
      <Card style={{ paddingHorizontal: 6, paddingVertical: 16 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 18 }}>
          {shown.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push(s.href as never)}
              accessibilityRole="button"
              accessibilityLabel={s.title}
              style={({ pressed }) => [styles.tile, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.icon, { backgroundColor: blocks[s.tone] }]}>
                <Ionicons name={s.icon} size={23} color={theme.ink} />
              </View>
              <Text numberOfLines={2} style={{ fontSize: 12, lineHeight: 15, textAlign: "center", color: theme.ink }}>{s.short}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { width: "25%", alignItems: "center", gap: 7, paddingHorizontal: 3 },
  icon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
});
