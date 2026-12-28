import { useState } from "react";
import { Stack } from "expo-router";
import { ScrollView } from "react-native";
import { searchServices } from "@/lib/services";
import { theme } from "@/lib/theme";
import { Card, Input, PageTitle, ServiceRow, Text } from "@/components/ui";

export default function Search() {
  const [query, setQuery] = useState("");
  const results = searchServices(query);

  return (
    <>
      <Stack.Screen options={{ title: "Search services" }} />
      <ScrollView contentContainerStyle={{ padding: 18, gap: 16 }} keyboardShouldPersistTaps="handled">
        <PageTitle title="Find a service" />
        <Input value={query} onChangeText={setQuery} placeholder="Try NIN, slip or airtime" accessibilityLabel="Search services" autoFocus autoCorrect={false} returnKeyType="search" style={{ backgroundColor: theme.surface }} />
        <Card style={{ padding: 0, overflow: "hidden" }}>
          {results.length === 0 ? (
            <Text style={{ padding: 18, fontSize: 14, lineHeight: 20, color: theme.inkMuted }}>{`No service matches "${query.trim()}". Try a shorter word.`}</Text>
          ) : (
            results.map((s, i) => <ServiceRow key={s.id} service={s} first={i === 0} />)
          )}
        </Card>
      </ScrollView>
    </>
  );
}
