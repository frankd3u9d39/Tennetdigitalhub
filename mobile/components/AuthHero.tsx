import { View } from "react-native";
import { Logo } from "@/components/Logo";
import { StackArt } from "@/components/Shapes";
import { Block, Text } from "@/components/ui";
import { theme } from "@/lib/theme";

/** Logo and coloured heading shared by the sign-in and sign-up screens. */
export function AuthHero({ title, text }: { title: string; text: string }) {
  return (
    <View style={{ gap: 20 }}>
      <Logo size={34} wordSize={24} />
      <Block tone="lilac" style={{ minHeight: 176, justifyContent: "flex-end", gap: 6, padding: 18 }}>
        <View pointerEvents="none" style={{ position: "absolute", right: -4, top: 6 }}>
          <StackArt size={148} />
        </View>
        <Text accessibilityRole="header" style={{ maxWidth: "56%", fontSize: 29, lineHeight: 34, letterSpacing: -0.8, fontWeight: "500", color: theme.ink }}>{title}</Text>
        <Text style={{ maxWidth: "56%", fontSize: 13.5, lineHeight: 19, color: theme.ink }}>{text}</Text>
      </Block>
    </View>
  );
}
