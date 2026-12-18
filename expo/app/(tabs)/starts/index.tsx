import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, SectionList, Text, View } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LoadProblem } from "@/components/LoadProblem";
import { StartRow, StartRowSkeleton } from "@/components/StartRow";
import { Input } from "@/components/ui/Input";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { FAMILIES, type FamilyId, groupByMonth, inFamily, kyivToday, matchesSearch } from "@/lib/starts";
import { useThemeColors } from "@/lib/theme";
import { useStarts } from "@/lib/use-starts";

export default function StartsScreen() {
  const c = useThemeColors();
  const clearance = useTabBarClearance();
  const { starts, status, reload } = useStarts();
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<FamilyId>("all");
  const [refreshing, setRefreshing] = useState(false);
  const today = kyivToday();

  const sections = useMemo(
    () => groupByMonth(starts.filter((s) => inFamily(s.category, family) && matchesSearch(s, query))),
    [starts, family, query],
  );
  const waiting = status === "loading" && starts.length === 0;
  const failed = (status === "error" || status === "unavailable") && starts.length === 0;

  const header = (
    <View className="gap-item pb-stack pt-stack">
      <View className="px-margin">
        <Input
          value={query}
          onChangeText={setQuery}
          placeholder="Назва, місто або організатор"
          accessibilityLabel="Пошук стартів"
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {FAMILIES.map((f) => {
          const active = f.id === family;
          return (
            <Pressable
              key={f.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                tick();
                setFamily(f.id);
              }}
              className={`min-h-[44px] items-center justify-center rounded-full min-w-[44px] px-3 ${active ? "bg-primary" : "bg-secondary active:bg-muted"}`}
            >
              <Text className={`text-[15px] font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <SectionList
        sections={waiting || failed ? [] : sections}
        keyExtractor={(item) => `${item.source}:${item.id}`}
        renderItem={({ item }) => <StartRow start={item} today={today} />}
        renderSectionHeader={({ section }) => (
          <View className="bg-background px-margin pb-stack pt-inset">
            <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
              {section.title}
            </Text>
          </View>
        )}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={header}
        ListEmptyComponent={
          waiting ? (
            <View>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <StartRowSkeleton key={i} />
              ))}
            </View>
          ) : failed ? (
            <LoadProblem unavailable={status === "unavailable"} onRetry={reload} />
          ) : (
            <View className="items-center gap-item px-margin py-pause">
              <Text className="text-center text-[17px] font-semibold text-foreground">Таких стартів не знайшлося</Text>
              <Pressable
                accessibilityRole="button"
                className="min-h-[44px] items-center justify-center rounded-control bg-primary/15 px-4 active:bg-primary/20"
                onPress={() => {
                  setQuery("");
                  setFamily("all");
                }}
              >
                <Text className="text-[15px] font-semibold text-primary">Показати всі старти</Text>
              </Pressable>
            </View>
          )
        }
        stickySectionHeadersEnabled
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingBottom: clearance + 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={c.primary}
            onRefresh={async () => {
              setRefreshing(true);
              await reload();
              setRefreshing(false);
            }}
          />
        }
      />
    </KeyboardAvoidingView>
  );
}

function Separator() {
  return <View className="ml-[84px] mr-margin h-hairline bg-border" />;
}
