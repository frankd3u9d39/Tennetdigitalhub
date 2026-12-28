import { router } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { servicesIn } from "@/lib/services";
import { theme } from "@/lib/theme";
import { Block, PageTitle, TabScreen, Text } from "@/components/ui";

export default function BillsHub() {
  const bills = servicesIn("bills");
  return (
    <TabScreen>
      <PageTitle title="Pay bills" subtitle="Everything is paid from your wallet balance." />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {bills.map((s, i) => {
          // With an odd number of bills the last one takes the whole row.
          const wide = i === bills.length - 1 && bills.length % 2 === 1;
          return (
            <Block
              key={s.id}
              tone={s.tone}
              onPress={() => router.push(s.href as never)}
              label={s.title}
              style={{ flexGrow: 1, flexBasis: wide ? "100%" : "45%", minHeight: wide ? 128 : 164, justifyContent: "space-between" }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.42)", alignItems: "center", justifyContent: "center" }}>
                  <Ionicons name={s.icon} size={24} color={theme.ink} />
                </View>
                <Ionicons name="arrow-forward" size={20} color={theme.ink} style={{ transform: [{ rotate: "-45deg" }] }} />
              </View>
              <View style={{ gap: 3 }}>
                <Text style={{ fontSize: 19, letterSpacing: -0.4, fontWeight: "500", color: theme.ink }}>{s.title}</Text>
                <Text style={{ fontSize: 13, lineHeight: 18, color: theme.ink }}>{s.desc}</Text>
              </View>
            </Block>
          );
        })}
      </View>
    </TabScreen>
  );
}
