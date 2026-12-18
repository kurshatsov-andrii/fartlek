import { Image } from "expo-image";

const source = require("../assets/logo.png");

/** The Fartlek mark as a rounded tile, the same picture as the app icon. */
export function Logo({ size = 96 }: { size?: number }) {
  return (
    <Image
      source={source}
      accessibilityLabel="Фартлек"
      contentFit="cover"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.22) }}
    />
  );
}
