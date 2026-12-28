import { ReactNode, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, fonts } from "@/components/Text";
import type { LedgerEntry } from "@/lib/api";
import { formatDate, formatNaira } from "@/lib/format";
import { priceLabel, usePrices } from "@/lib/prices";
import { getService, type Service, type ServiceId } from "@/lib/services";
import { blocks, TAB_BAR_CLEARANCE, theme, type Tone } from "@/lib/theme";

export { Text };

type IconName = keyof typeof Ionicons.glyphMap;

/** A scrolling tab screen: safe area, page padding, and room for the floating tab bar. */
export function TabScreen({ children, onRefresh }: { children: ReactNode; onRefresh?: () => Promise<void> }) {
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    await onRefresh?.();
    setRefreshing(false);
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.tabContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.ink} /> : undefined}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text accessibilityRole="header" style={{ fontSize: 28, lineHeight: 34, letterSpacing: -0.6, fontWeight: "500", color: theme.ink }}>{title}</Text>
      {subtitle ? <Text style={{ fontSize: 14, lineHeight: 20, color: theme.inkMuted }}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionTitle({ children, action }: { children: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Text accessibilityRole="header" style={{ fontSize: 20, letterSpacing: -0.4, fontWeight: "500", color: theme.ink }}>{children}</Text>
      {action ? (
        <Pressable onPress={action.onPress} hitSlop={12} accessibilityRole="button">
          <Text style={{ fontSize: 13.5, fontWeight: "500", color: theme.accent }}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** A solid pastel panel. */
export function Block({ tone, children, style, onPress, label }: { tone: Tone; children: ReactNode; style?: ViewStyle; onPress?: () => void; label?: string }) {
  const base = [styles.block, { backgroundColor: blocks[tone] }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [base, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

/** The small translucent pill that sits on a colour block. */
export function Tag({ children }: { children: string }) {
  return (
    <View style={styles.tag}>
      <Text style={{ fontSize: 12.5, color: theme.ink }}>{children}</Text>
    </View>
  );
}

export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Ionicons name={icon} size={21} color={theme.ink} />
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  loading,
  disabled,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}) {
  const isDisabled = disabled || loading;
  const fg = variant === "primary" ? theme.onDark : theme.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-busy={!!loading}
      style={({ pressed }) => [
        styles.btn,
        variant === "primary" ? styles.btnPrimary : styles.btnSecondary,
        disabled && !loading && { opacity: 0.4 },
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ fontSize: 15.5, fontWeight: "500", color: fg }}>{label}</Text>}
    </Pressable>
  );
}

/** A selectable pill. `grow` makes a row of them share the width equally. */
export function Chip({ label, sub, on, onPress, grow }: { label: string; sub?: string; on: boolean; onPress: () => void; grow?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      aria-selected={on}
      style={({ pressed }) => [
        styles.chip,
        grow && { flex: 1, paddingHorizontal: 6 },
        on && { backgroundColor: theme.dark, borderColor: theme.dark },
        pressed && styles.pressed,
      ]}
    >
      <Text style={{ fontSize: 13.5, fontWeight: "500", color: on ? theme.onDark : theme.ink }}>{label}</Text>
      {sub ? <Text style={{ fontSize: 12, color: on ? theme.onDarkMuted : theme.inkFaint }}>{sub}</Text> : null}
    </Pressable>
  );
}

/** A selectable full-width row with a price, for plans, packages and PINs. */
export function OptionRow({ label, price, on, onPress }: { label: string; price: number; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      aria-selected={on}
      style={({ pressed }) => [styles.option, on && { borderColor: theme.accent, backgroundColor: theme.accentSoft }, pressed && styles.pressed]}
    >
      <Text style={{ flex: 1, fontSize: 14, color: theme.ink }}>{label}</Text>
      <Text style={{ fontSize: 14, fontWeight: "600", color: theme.accent }}>{formatNaira(price)}</Text>
    </Pressable>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 13, fontWeight: "500", color: theme.inkMuted }}>{label}</Text>
      {children}
    </View>
  );
}

export function Input(props: TextInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={theme.inkFaint}
      {...props}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
      style={[styles.input, focused && { borderColor: theme.accent, backgroundColor: theme.surface }, props.style]}
    />
  );
}

export function Badge({ status }: { status: string }) {
  const tone =
    status === "successful" || status === "success"
      ? { bg: theme.successSoft, fg: theme.success }
      : status === "pending"
        ? { bg: theme.warnSoft, fg: theme.warn }
        : { bg: theme.dangerSoft, fg: theme.danger };
  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      <Text style={{ fontSize: 11.5, fontWeight: "500", textTransform: "capitalize", color: tone.fg }}>{status}</Text>
    </View>
  );
}

/** A service in a list. */
export function ServiceRow({ service, first }: { service: Service; first?: boolean }) {
  const cost = priceLabel(service.id as ServiceId, usePrices());
  return (
    <Pressable
      onPress={() => router.push(service.href as never)}
      accessibilityRole="button"
      accessibilityLabel={service.title}
      style={({ pressed }) => [styles.row, !first && styles.rowDivider, pressed && { backgroundColor: theme.surfaceRaised }]}
    >
      <View style={[styles.rowIcon, { backgroundColor: blocks[service.tone] }]}>
        <Ionicons name={service.icon} size={21} color={theme.ink} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 15, fontWeight: "500", color: theme.ink }}>{service.title}</Text>
        <Text style={{ fontSize: 12.5, lineHeight: 17, color: theme.inkFaint }}>{service.desc}</Text>
      </View>
      {cost ? <Text style={{ fontSize: 13, fontWeight: "500", color: theme.ink }}>{cost}</Text> : null}
      <Ionicons name="chevron-forward" size={16} color={theme.inkFaint} />
    </Pressable>
  );
}

/** A wallet movement in a list. */
export function LedgerRow({ entry, first, detailed }: { entry: LedgerEntry; first?: boolean; detailed?: boolean }) {
  const credit = entry.direction === "credit";
  return (
    <View style={[styles.row, !first && styles.rowDivider]}>
      <View style={[styles.rowIcon, { backgroundColor: credit ? blocks.mint : theme.surfaceRaised }]}>
        <Ionicons name={credit ? "arrow-down" : "arrow-up"} size={19} color={theme.ink} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 14.5, fontWeight: "500", color: theme.ink }} numberOfLines={detailed ? 2 : 1}>{entry.label}</Text>
        {detailed && entry.detail ? <Text style={{ fontSize: 12.5, lineHeight: 17, color: theme.inkFaint }} numberOfLines={2}>{entry.detail}</Text> : null}
        <Text style={{ fontSize: 12.5, color: theme.inkFaint }}>{formatDate(entry.createdAt)}</Text>
      </View>
      <View style={{ alignItems: "flex-end", gap: 5 }}>
        <Text style={{ fontSize: 14.5, fontWeight: "600", color: credit ? theme.success : theme.ink }}>
          {`${credit ? "+" : "-"}${formatNaira(entry.amount)}`}
        </Text>
        {detailed || (entry.status !== "successful" && entry.status !== "success") ? <Badge status={entry.status} /> : null}
      </View>
    </View>
  );
}

/** The coloured header at the top of a service screen. `price` overrides the listed one when it varies. */
export function ServiceHero({ id, price }: { id: ServiceId; price?: number }) {
  const s = getService(id);
  const listed = priceLabel(id, usePrices());
  const cost = price !== undefined ? formatNaira(price) : listed;
  return (
    <Block tone={s.tone} style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={styles.heroIcon}>
          <Ionicons name={s.icon} size={24} color={theme.ink} />
        </View>
        {cost ? <Tag>{cost}</Tag> : null}
      </View>
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={{ fontSize: 24, lineHeight: 30, letterSpacing: -0.5, fontWeight: "500", color: theme.ink }}>{s.title}</Text>
        <Text style={{ fontSize: 13.5, lineHeight: 19, color: theme.ink }}>{s.desc}</Text>
      </View>
    </Block>
  );
}

const styles = StyleSheet.create({
  tabContent: { padding: 18, paddingBottom: TAB_BAR_CLEARANCE, gap: 20, width: "100%", maxWidth: 560, alignSelf: "center" },
  pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] },
  card: { backgroundColor: theme.surface, borderRadius: theme.radiusLg, padding: 18 },
  block: { borderRadius: theme.radiusLg, padding: 16, overflow: "hidden" },
  tag: { alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.42)", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  iconButton: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, alignItems: "center", justifyContent: "center" },
  btn: { minHeight: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", flexDirection: "row", paddingHorizontal: 20 },
  btnPrimary: { backgroundColor: theme.dark },
  btnSecondary: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
  chip: { minHeight: 44, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 24, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, alignItems: "center", justifyContent: "center" },
  option: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52, paddingVertical: 12, paddingHorizontal: 16, borderRadius: theme.radius, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface },
  input: {
    height: 54,
    borderRadius: theme.radius,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: theme.surfaceRaised,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: fonts.regular,
    color: theme.ink,
    // The focus border above replaces the browser's own outline.
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  badge: { alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  rowDivider: { borderTopWidth: 1, borderTopColor: theme.border },
  rowIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  heroIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.42)", alignItems: "center", justifyContent: "center" },
});
