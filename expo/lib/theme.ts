import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Fartlek's idea: the date of a start set like a bib number, orange on black. Numerals use `numerals`.
export const numerals = "SpaceGrotesk_700Bold";

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#0a0a0a",
    foreground: "#f5f5f5",
    card: "#161616",
    cardForeground: "#f5f5f5",
    primary: "#ff6433",
    primaryForeground: "#0f0f0f",
    secondary: "#1f1f1f",
    secondaryForeground: "#f5f5f5",
    muted: "#1f1f1f",
    mutedForeground: "#a8a8a8",
    destructive: "#ff453a",
    destructiveForeground: "#0f0f0f",
    border: "#2a2a2a",
    input: "#1f1f1f",
  },
  dark: {
    background: "#0a0a0a",
    foreground: "#f5f5f5",
    card: "#161616",
    cardForeground: "#f5f5f5",
    primary: "#ff6433",
    primaryForeground: "#0f0f0f",
    secondary: "#1f1f1f",
    secondaryForeground: "#f5f5f5",
    muted: "#1f1f1f",
    mutedForeground: "#a8a8a8",
    destructive: "#ff453a",
    destructiveForeground: "#0f0f0f",
    border: "#2a2a2a",
    input: "#1f1f1f",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
