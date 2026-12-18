import { useState } from "react";
import { Pressable, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";
import { UKRAINE_OUTLINE } from "@/lib/ukraine-outline";

const WEST = 21.8;
const EAST = 40.4;
const NORTH = 52.6;
const SOUTH = 44.1;
// Width over height at Ukraine's latitude, so the country keeps its shape.
const ASPECT = ((EAST - WEST) * Math.cos((48.4 * Math.PI) / 180)) / (NORTH - SOUTH);
const W = 1000;
const H = W / ASPECT;
const x = (lng: number) => ((lng - WEST) / (EAST - WEST)) * W;
const y = (lat: number) => ((NORTH - lat) / (NORTH - SOUTH)) * H;
const OUTLINE = `${UKRAINE_OUTLINE.map(([lng, lat], i) => `${i ? "L" : "M"}${x(lng).toFixed(1)} ${y(lat).toFixed(1)}`).join(" ")} Z`;

export interface MapCity {
  city: string;
  lat: number;
  lng: number;
  count: number;
}

/** A schematic map of Ukraine: one dot per city, larger where more starts are held. */
export function UkraineMap({ cities, selected, onSelect }: { cities: MapCity[]; selected: string | null; onSelect: (city: string | null) => void }) {
  const c = useThemeColors();
  const [width, setWidth] = useState(0);
  const scale = width / W;
  const dot = (count: number) => 9 + Math.min(18, Math.sqrt(count) * 6);
  // Smaller cities are drawn and pressed above larger neighbours.
  const ordered = [...cities].sort((a, b) => b.count - a.count);
  return (
    <View style={{ width: "100%", aspectRatio: ASPECT }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} accessibilityLabel="Мапа України з містами стартів">
        <Path d={OUTLINE} fill={c.card} stroke={c.border} strokeWidth={3} strokeLinejoin="round" />
        {ordered.map((city) => {
          const active = city.city === selected;
          return (
            <Circle
              key={city.city}
              cx={x(city.lng)}
              cy={y(city.lat)}
              r={dot(city.count)}
              fill={c.primary}
              fillOpacity={selected && !active ? 0.35 : active ? 1 : 0.8}
              stroke={active ? c.foreground : c.background}
              strokeWidth={active ? 5 : 2}
            />
          );
        })}
      </Svg>
      {width > 0
        ? ordered.map((city) => (
            <Pressable
              key={city.city}
              accessibilityRole="button"
              accessibilityLabel={`${city.city}, стартів: ${city.count}`}
              accessibilityState={{ selected: city.city === selected }}
              onPress={() => onSelect(city.city === selected ? null : city.city)}
              style={{ position: "absolute", width: 44, height: 44, left: x(city.lng) * scale - 22, top: y(city.lat) * scale - 22 }}
            />
          ))
        : null}
    </View>
  );
}
