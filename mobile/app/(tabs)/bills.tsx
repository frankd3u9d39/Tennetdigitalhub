import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "@/lib/theme";

const ITEMS: { title: string; desc: string; icon: keyof typeof Ionicons.glyphMap; href: string }[] = [
  { title: "Airtime", desc: "Top up any Nigerian network", icon: "phone-portrait-outline", href: "/service/airtime" },
  { title: "Data", desc: "Buy data bundles", icon: "wifi-outline", href: "/service/data" },
  { title: "Electricity", desc: "Pay prepaid or postpaid meters", icon: "flash-outline", href: "/service/electricity" },
  { title: "Cable TV", desc: "DStv, GOtv, StarTimes", icon: "tv-outline", href: "/service/cable" },
  { title: "Exam PINs", desc: "WAEC, NECO, NABTEB", icon: "school-outline", href: "/service/exam" },
];

export default function BillsHub() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }}>
        <View>
          <Text style={{ fontSize: 22, fontWeight: "700", color: theme.ink }}>Pay bills</Text>
          <Text style={{ fontSize: 13.5, color: theme.inkMuted, marginTop: 2 }}>Airtime, data, electricity and cable TV.</Text>
        </View>
        <View style={{ gap: 12 }}>
          {ITEMS.map((it) => (
            <Pressable
              key={it.title}
              onPress={() => router.push(it.href as never)}
              style={({ pressed }) => [
                { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 16, padding: 16 },
                pressed && { backgroundColor: theme.surfaceRaised },
              ]}
            >
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: theme.accentSoft, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name={it.icon} size={22} color={theme.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, color: theme.ink, fontWeight: "600" }}>{it.title}</Text>
                <Text style={{ fontSize: 12.5, color: theme.inkFaint }}>{it.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.inkFaint} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
