import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";

type Svc = { title: string; desc: string; price?: number; icon: keyof typeof Ionicons.glyphMap; href: string };

const SECTIONS: { heading: string; items: Svc[] }[] = [
  {
    heading: "NIN services",
    items: [
      { title: "NIN verification", desc: "Confirm a NIN against the national registry", price: 250, icon: "finger-print-outline", href: "/service/lookup?type=nin" },
      { title: "NIN phone search", desc: "Find a NIN from a registered phone number", price: 350, icon: "call-outline", href: "/service/retrieval?type=nin_phone" },
      { title: "NIN by tracking ID", desc: "Look up a NIN using its tracking ID", price: 350, icon: "barcode-outline", href: "/service/retrieval?type=nin_tracking" },
      { title: "NIN demography search", desc: "Find a NIN by name, gender and date of birth", price: 400, icon: "search-outline", href: "/service/demography" },
      { title: "NIN slip (PDF)", desc: "Generate an official NIN slip", price: 300, icon: "document-text-outline", href: "/service/slip?type=nin" },
    ],
  },
  {
    heading: "BVN services",
    items: [
      { title: "BVN verification", desc: "Match a BVN and pull enrolment details", price: 250, icon: "shield-checkmark-outline", href: "/service/lookup?type=bvn" },
      { title: "BVN phone search", desc: "Recover a BVN from a registered phone number", price: 300, icon: "call-outline", href: "/service/retrieval?type=bvn_phone" },
      { title: "BVN slip (PDF)", desc: "Generate an official BVN slip", price: 300, icon: "document-text-outline", href: "/service/slip?type=bvn" },
    ],
  },
  {
    heading: "Registrations & corrections",
    items: [
      { title: "NIN modification", desc: "Correct name, phone or address", icon: "create-outline", href: "/service/nin-modification" },
      { title: "CAC registration", desc: "Register a business, company or NGO", icon: "business-outline", href: "/service/cac" },
    ],
  },
];

export default function VerifyHub() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 18 }}>
        <View>
          <Text style={{ fontSize: 22, fontWeight: "700", color: theme.ink }}>Verify &amp; search</Text>
          <Text style={{ fontSize: 13.5, color: theme.inkMuted, marginTop: 2 }}>Identity checks and record retrieval.</Text>
        </View>

        {SECTIONS.map((section) => (
          <View key={section.heading} style={{ gap: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 1, color: theme.inkFaint }}>
              {section.heading}
            </Text>
            <View style={{ backgroundColor: theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border, overflow: "hidden" }}>
              {section.items.map((s, i) => (
                <Pressable
                  key={s.title}
                  onPress={() => router.push(s.href as never)}
                  style={({ pressed }) => [
                    { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: theme.border },
                    pressed && { backgroundColor: theme.surfaceRaised },
                  ]}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: theme.accentSoft, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={s.icon} size={20} color={theme.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14.5, color: theme.ink, fontWeight: "500" }}>{s.title}</Text>
                    <Text style={{ fontSize: 12, color: theme.inkFaint }} numberOfLines={1}>{s.desc}</Text>
                  </View>
                  {s.price !== undefined ? <Text style={{ fontSize: 12.5, color: theme.accent, fontWeight: "600" }}>{formatNaira(s.price)}</Text> : null}
                  <Ionicons name="chevron-forward" size={16} color={theme.inkFaint} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
