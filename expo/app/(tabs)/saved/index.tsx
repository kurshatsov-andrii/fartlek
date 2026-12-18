import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, ScrollView, View } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LoadProblem } from "@/components/LoadProblem";
import { EmptyState } from "@/components/native";
import { SignInPrompt } from "@/components/SignInPrompt";
import { StartRow, StartRowSkeleton } from "@/components/StartRow";
import { readable } from "@/lib/layout";
import { kyivToday } from "@/lib/starts";
import { useThemeColors } from "@/lib/theme";
import { useSaved } from "@/lib/use-saved";

export default function SavedScreen() {
  const c = useThemeColors();
  const router = useRouter();
  const clearance = useTabBarClearance();
  const { starts, status, reload } = useSaved();
  const [refreshing, setRefreshing] = useState(false);
  const today = kyivToday();

  if (status === "signedOut") {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ ...readable, flexGrow: 1, paddingBottom: clearance }}>
        <SignInPrompt title="Ваші збережені старти" description="Увійдіть, щоб бачити старти, які ви зберегли на сайті, і додавати нові." />
      </ScrollView>
    );
  }

  const waiting = status === "loading" && starts.length === 0;
  const failed = (status === "error" || status === "unavailable") && starts.length === 0;

  return (
    <FlatList
      data={waiting || failed ? [] : starts}
      keyExtractor={(item) => `${item.source}:${item.id}`}
      renderItem={({ item }) => <StartRow start={item} today={today} showMonth />}
      ItemSeparatorComponent={Separator}
      ListEmptyComponent={
        waiting ? (
          <View>
            {[0, 1, 2].map((i) => (
              <StartRowSkeleton key={i} />
            ))}
          </View>
        ) : failed ? (
          <LoadProblem unavailable={status === "unavailable"} onRetry={reload} />
        ) : (
          <EmptyState
            title="Ще немає збережених стартів"
            description="Збережіть старт на його сторінці — і він зʼявиться тут і на сайті."
            action={{ label: "Переглянути старти", onPress: () => router.navigate("/starts") }}
          />
        )
      }
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, flexGrow: 1, paddingTop: 8, paddingBottom: clearance + 16 }}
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
  );
}

function Separator() {
  return <View className="ml-[84px] mr-margin h-hairline bg-border" />;
}
