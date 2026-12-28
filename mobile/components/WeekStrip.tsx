import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/Text";
import { theme } from "@/lib/theme";

export function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * The last seven days, oldest first. A dot marks a day with wallet activity.
 * Today is highlighted until another day is picked.
 */
export function WeekStrip({ activity, selected, onSelect }: { activity: string[]; selected: Date | null; onSelect: (day: Date) => void }) {
  const today = new Date();
  const active = activity.map((iso) => new Date(iso));
  const days = Array.from({ length: 7 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i));

  return (
    <View style={{ flexDirection: "row", gap: 5 }}>
      {days.map((day) => {
        const on = sameDay(day, selected ?? today);
        const hasActivity = active.some((d) => sameDay(d, day));
        return (
          <Pressable
            key={day.toDateString()}
            onPress={() => onSelect(day)}
            accessibilityRole="button"
            aria-selected={on}
            accessibilityLabel={`${day.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" })}${hasActivity ? ", has activity" : ""}`}
            style={({ pressed }) => [styles.day, on && styles.dayOn, pressed && { opacity: 0.8 }]}
          >
            <View style={[styles.dot, hasActivity && { backgroundColor: on ? theme.onDark : theme.ink }]} />
            <Text style={{ fontSize: 12, color: on ? theme.onDark : theme.inkFaint }}>{day.toLocaleDateString("en-NG", { weekday: "short" })}</Text>
            <Text style={{ fontSize: 14, fontWeight: "500", color: on ? theme.onDark : theme.ink }}>{day.getDate()}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  day: { flex: 1, height: 70, borderRadius: 24, borderWidth: 1, borderColor: "#cfcdd9", alignItems: "center", justifyContent: "center", gap: 3 },
  dayOn: { backgroundColor: theme.dark, borderColor: theme.dark },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
