import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/lib/theme";

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];
type IconName = keyof typeof Ionicons.glyphMap;

const ICONS: Record<string, [idle: IconName, active: IconName]> = {
  index: ["home-outline", "home"],
  wallet: ["wallet-outline", "wallet"],
  verify: ["finger-print-outline", "finger-print"],
  bills: ["receipt-outline", "receipt"],
  settings: ["person-outline", "person"],
};

const HEIGHT = 66;
const INSET = 5;
const KNOB = HEIGHT - INSET * 2;

/** Floating dark pill with a white knob that slides to the active tab. */
export function TabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);

  // The first and last knobs sit flush with the rounded ends; the rest are spread evenly between them.
  const step = width ? (width - INSET * 2 - KNOB) / (state.routes.length - 1) : 0;

  useEffect(() => {
    if (!step) return;
    const toValue = INSET + step * state.index;
    if (!placed.current) {
      placed.current = true;
      x.setValue(toValue);
      return;
    }
    Animated.spring(x, { toValue, useNativeDriver: true, speed: 18, bounciness: 5 }).start();
  }, [state.index, step, x]);

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 14) }]}>
      <View style={styles.bar} accessibilityRole="tablist" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width ? <Animated.View style={[styles.knob, { transform: [{ translateX: x }] }]} /> : null}
        {state.routes.map((route, i) => {
          const active = state.index === i;
          const [idleIcon, activeIcon] = ICONS[route.name] ?? ["ellipse-outline", "ellipse"];
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              aria-selected={active}
              accessibilityLabel={descriptors[route.key].options.title ?? route.name}
              onPress={() => {
                const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!active && !event.defaultPrevented) navigation.navigate(route.name, route.params);
              }}
              style={[styles.tab, { left: INSET + step * i }]}
            >
              <Ionicons name={active ? activeIcon : idleIcon} size={23} color={active ? theme.ink : theme.onDark} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 24, right: 24, alignItems: "center" },
  bar: {
    width: "100%",
    maxWidth: 420,
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    backgroundColor: theme.dark,
    shadowColor: "#0e0f1a",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  knob: { position: "absolute", top: INSET, left: 0, width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: theme.surface },
  tab: { position: "absolute", top: INSET, width: KNOB, height: KNOB, alignItems: "center", justifyContent: "center" },
});
