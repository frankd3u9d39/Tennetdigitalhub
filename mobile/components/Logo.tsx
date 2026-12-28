import { View } from "react-native";
import { Text } from "@/components/Text";
import Svg, { Defs, LinearGradient, Stop, Path } from "react-native-svg";
import { theme } from "@/lib/theme";

// The Tennet mark (navy "T" with a gold diagonal) + wordmark, matching the website logo.
export function Logo({ size = 32, wordSize = 22 }: { size?: number; wordSize?: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Svg width={size} height={size} viewBox="0 0 44 44">
        <Defs>
          <LinearGradient id="tennetNavy" x1="4" y1="4" x2="30" y2="40" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#3a4e86" />
            <Stop offset="1" stopColor="#1a2547" />
          </LinearGradient>
          <LinearGradient id="tennetGold" x1="16" y1="10" x2="40" y2="34" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#F0C468" />
            <Stop offset="1" stopColor="#B6822A" />
          </LinearGradient>
        </Defs>
        <Path d="M4 5H33L26 12H24.5V39H16.5V12H4V5Z" fill="url(#tennetNavy)" />
        <Path d="M18.5 39V27.5L38 8V19.5L18.5 39Z" fill="url(#tennetGold)" />
      </Svg>
      <Text style={{ fontSize: wordSize, fontWeight: "800", letterSpacing: -0.5 }}>
        <Text style={{ fontWeight: "800", color: theme.ink }}>TEN</Text>
        <Text style={{ fontWeight: "800", color: "#9a6a14" }}>N</Text>
        <Text style={{ fontWeight: "800", color: theme.ink }}>E</Text>
        <Text style={{ fontWeight: "800", color: "#9a6a14" }}>T</Text>
      </Text>
    </View>
  );
}
