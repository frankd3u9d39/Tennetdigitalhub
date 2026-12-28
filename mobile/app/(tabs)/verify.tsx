import { router } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { priceLabel, usePrices } from "@/lib/prices";
import { getService, servicesIn, type ServiceGroup, type ServiceId } from "@/lib/services";
import { theme } from "@/lib/theme";
import { Block, Card, PageTitle, SectionTitle, ServiceRow, TabScreen, Tag, Text } from "@/components/ui";

const FEATURED: { id: ServiceId; short: string }[] = [
  { id: "nin-lookup", short: "Verify NIN" },
  { id: "bvn-lookup", short: "Verify BVN" },
];

const SECTIONS: { heading: string; group: ServiceGroup }[] = [
  { heading: "NIN services", group: "nin" },
  { heading: "BVN services", group: "bvn" },
  { heading: "Business", group: "business" },
];

export default function VerifyHub() {
  const prices = usePrices();
  return (
    <TabScreen>
      <PageTitle title="Verify" subtitle="Identity checks, slips and record searches." />

      <View style={{ flexDirection: "row", gap: 10 }}>
        {FEATURED.map(({ id, short }) => {
          const s = getService(id);
          return (
            <Block key={id} tone={s.tone} onPress={() => router.push(s.href as never)} label={s.title} style={{ flex: 1, minHeight: 150, justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Tag>{priceLabel(id, prices) ?? ""}</Tag>
                <Ionicons name="arrow-forward" size={20} color={theme.ink} style={{ transform: [{ rotate: "-45deg" }] }} />
              </View>
              <View style={{ gap: 10 }}>
                <Ionicons name={s.icon} size={30} color={theme.ink} />
                <Text style={{ fontSize: 19, letterSpacing: -0.4, fontWeight: "500", color: theme.ink }}>{short}</Text>
              </View>
            </Block>
          );
        })}
      </View>

      {SECTIONS.map(({ heading, group }) => (
        <View key={group} style={{ gap: 12 }}>
          <SectionTitle>{heading}</SectionTitle>
          <Card style={{ padding: 0, overflow: "hidden" }}>
            {servicesIn(group)
              .filter((s) => !FEATURED.some((f) => f.id === s.id))
              .map((s, i) => <ServiceRow key={s.id} service={s} first={i === 0} />)}
          </Card>
        </View>
      ))}
    </TabScreen>
  );
}
