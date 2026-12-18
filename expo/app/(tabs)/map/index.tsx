import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LoadProblem } from "@/components/LoadProblem";
import { StartRow, StartRowSkeleton } from "@/components/StartRow";
import { UkraineMap } from "@/components/UkraineMap";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { citiesOf, kyivToday, startsCount } from "@/lib/starts";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { type Start, useStarts } from "@/lib/use-starts";

type City = ReturnType<typeof citiesOf>[number];
type Row = { kind: "city"; city: City } | { kind: "start"; start: Start };

export default function MapScreen() {
  const c = useThemeColors();
  const clearance = useTabBarClearance();
  const { starts, status, reload } = useStarts();
  const [selected, setSelected] = useState<string | null>(null);
  const today = kyivToday();
  const cities = useMemo(() => citiesOf(starts), [starts]);
  const rows = useMemo<Row[]>(
    () =>
      selected
        ? starts.filter((s) => s.city === selected).map((start) => ({ kind: "start", start }))
        : cities.map((city) => ({ kind: "city", city })),
    [selected, starts, cities],
  );
  const waiting = status === "loading" && starts.length === 0;
  const failed = (status === "error" || status === "unavailable") && starts.length === 0;
  const select = (city: string | null) => {
    tick();
    setSelected(city);
  };

  return (
    <FlatList
      data={waiting || failed ? [] : rows}
      keyExtractor={(row) => (row.kind === "city" ? `city:${row.city.city}` : `${row.start.source}:${row.start.id}`)}
      renderItem={({ item }) =>
        item.kind === "start" ? (
          <StartRow start={item.start} today={today} showMonth />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.city.city}, ${startsCount(item.city.count)}`}
            onPress={() => select(item.city.city)}
            className="min-h-[52px] flex-row items-center gap-item px-margin active:bg-secondary"
          >
            <Text className="flex-1 text-[17px] text-foreground">{item.city.city}</Text>
            <Text className="text-[15px] text-muted-foreground">{startsCount(item.city.count)}</Text>
            <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />
          </Pressable>
        )
      }
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={
        <View className="gap-inset pb-stack pt-stack">
          <View className="px-inset">
            <UkraineMap cities={cities} selected={selected} onSelect={select} />
          </View>
          <View className="min-h-[44px] flex-row items-center justify-between gap-item px-margin">
            <Text accessibilityRole="header" className="flex-1 text-[22px] font-bold text-foreground">
              {selected ?? "Міста"}
            </Text>
            {selected ? (
              <Pressable accessibilityRole="button" onPress={() => select(null)} className="min-h-[44px] items-center justify-center rounded-control px-inset active:bg-secondary">
                <Text className="text-[15px] font-semibold text-primary">Усі міста</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      }
      ListEmptyComponent={
        waiting ? (
          <View>
            {[0, 1, 2, 3].map((i) => (
              <StartRowSkeleton key={i} />
            ))}
          </View>
        ) : failed ? (
          <LoadProblem unavailable={status === "unavailable"} onRetry={reload} />
        ) : undefined
      }
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingBottom: clearance + 16 }}
    />
  );
}

function Separator() {
  return <View className="mx-margin h-hairline bg-border" />;
}
