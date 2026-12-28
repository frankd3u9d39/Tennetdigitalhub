import { Platform, StyleSheet, Text as RNText, type TextProps } from "react-native";

// React Native can't synthesise weights for a custom font: each weight is its own family.
// This maps `fontWeight` to the right Lexend file so screens can keep using ordinary weights.
// Browsers fetch a font on first use, so they need something sensible to show meanwhile.
const face = (name: string) => (Platform.OS === "web" ? `${name}, system-ui, sans-serif` : name);

export const fonts = {
  regular: face("Lexend_400Regular"),
  medium: face("Lexend_500Medium"),
  semibold: face("Lexend_600SemiBold"),
};

function familyFor(weight: unknown): string {
  const w = weight === "bold" ? 700 : Number(weight ?? 400);
  if (w >= 600) return fonts.semibold;
  if (w >= 500) return fonts.medium;
  return fonts.regular;
}

export function Text({ style, ...props }: TextProps) {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  return <RNText {...props} style={[rest, { fontFamily: familyFor(fontWeight) }]} />;
}
