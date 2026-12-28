import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";

// Soft 3D shapes drawn as vectors, so they stay sharp and add no image downloads.

/** A tumbling stack of coins, blocks and a ring, for the large cards. */
export function StackArt({ size = 150 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 1.1} viewBox="0 0 150 165">
      <Defs>
        <LinearGradient id="saOrange" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#ffb52e" />
          <Stop offset="1" stopColor="#f07800" />
        </LinearGradient>
        <LinearGradient id="saOrangeSide" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#ff9d0a" />
          <Stop offset="1" stopColor="#c95a00" />
        </LinearGradient>
        <LinearGradient id="saSlate" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#6d7f8f" />
          <Stop offset="1" stopColor="#27333f" />
        </LinearGradient>
        <RadialGradient id="saMauve" cx="0.35" cy="0.25" r="0.9">
          <Stop offset="0" stopColor="#dccbe0" />
          <Stop offset="0.55" stopColor="#a08fa8" />
          <Stop offset="1" stopColor="#62546c" />
        </RadialGradient>
        <RadialGradient id="saStone" cx="0.35" cy="0.25" r="0.9">
          <Stop offset="0" stopColor="#c9bfbd" />
          <Stop offset="0.55" stopColor="#8d8280" />
          <Stop offset="1" stopColor="#4f4746" />
        </RadialGradient>
        <RadialGradient id="saShadow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#3a2a8a" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#3a2a8a" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Ellipse cx="84" cy="150" rx="62" ry="13" fill="url(#saShadow)" />

      {/* Slate tube */}
      <G transform="rotate(-14 38 66)">
        <Rect x="24" y="42" width="62" height="50" rx="16" fill="url(#saSlate)" />
        <Ellipse cx="28" cy="67" rx="17" ry="25" fill="#5d6f7f" />
        <Ellipse cx="28" cy="67" rx="8" ry="12" fill="#1a232c" />
      </G>

      {/* Orange tube */}
      <G transform="rotate(24 88 34)">
        <Rect x="58" y="14" width="46" height="44" rx="14" fill="url(#saOrangeSide)" />
        <Ellipse cx="102" cy="36" rx="19" ry="23" fill="url(#saOrange)" />
        <Ellipse cx="102" cy="36" rx="9" ry="11.5" fill="#a84300" />
      </G>

      {/* Rounded blocks */}
      <G transform="rotate(8 98 82)">
        <Rect x="70" y="58" width="56" height="48" rx="18" fill="url(#saMauve)" />
        <Path d="M80 68c8-5 24-6 34-2" stroke="#fff" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" fill="none" />
      </G>
      <G transform="rotate(-8 86 126)">
        <Rect x="60" y="102" width="52" height="45" rx="17" fill="url(#saStone)" />
        <Path d="M70 111c8-4 21-5 30-2" stroke="#fff" strokeOpacity="0.3" strokeWidth="4" strokeLinecap="round" fill="none" />
      </G>

      {/* Yellow ring */}
      <Circle cx="38" cy="118" r="15" stroke="#c9ad00" strokeWidth="11" fill="none" />
      <Circle cx="36.5" cy="116" r="15" stroke="#ffe92e" strokeWidth="10" fill="none" />
    </Svg>
  );
}

/** Balanced spheres, for the smaller cards. */
export function BalanceArt({ size = 84 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 84 84">
      <Defs>
        <RadialGradient id="baPeach" cx="0.35" cy="0.3" r="0.85">
          <Stop offset="0" stopColor="#fff0e6" />
          <Stop offset="0.6" stopColor="#ecc4b0" />
          <Stop offset="1" stopColor="#b98570" />
        </RadialGradient>
        <RadialGradient id="baTeal" cx="0.35" cy="0.3" r="0.85">
          <Stop offset="0" stopColor="#8fc0bd" />
          <Stop offset="0.6" stopColor="#4b7f80" />
          <Stop offset="1" stopColor="#234648" />
        </RadialGradient>
        <RadialGradient id="baShadow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#1f3d78" stopOpacity="0.4" />
          <Stop offset="1" stopColor="#1f3d78" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx="46" cy="77" rx="36" ry="6" fill="url(#baShadow)" />
      <Path d="M34 77a19 19 0 0 1 38 0z" fill="url(#baPeach)" />
      <Circle cx="53" cy="33" r="27" fill="url(#baPeach)" />
      <Ellipse cx="50" cy="28" rx="17" ry="15" fill="#d9a892" fillOpacity="0.45" transform="rotate(-24 50 28)" />
      <Circle cx="18" cy="62" r="15" fill="url(#baTeal)" />
      <Path d="M5 57c8 5 19 4 26-2M4 65c9 5 21 4 28-2" stroke="#1d3c3e" strokeWidth="2.4" fill="none" />
      <Circle cx="41" cy="70" r="7.5" fill="#e79a63" />
    </Svg>
  );
}
