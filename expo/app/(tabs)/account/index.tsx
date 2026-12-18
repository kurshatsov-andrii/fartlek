import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { RefreshControl, ScrollView, SectionList, Text, View } from "react-native";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { RegistrationRow } from "@/components/RegistrationRow";
import { SignInPrompt } from "@/components/SignInPrompt";
import { StartRowSkeleton } from "@/components/StartRow";
import { Button } from "@/components/ui/Button";
import { readable } from "@/lib/layout";
import { splitRegistrations } from "@/lib/registrations";
import { kyivToday } from "@/lib/starts";
import { signOut, useSession } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";
import { useCabinet } from "@/lib/use-registrations";

export default function AccountScreen() {
  const c = useThemeColors();
  const router = useRouter();
  const clearance = useTabBarClearance();
  const { session } = useSession();
  const { account, registrations, status, reload } = useCabinet();
  const [refreshing, setRefreshing] = useState(false);

  const sections = useMemo(() => {
    const { upcoming, past } = splitRegistrations(registrations, kyivToday());
    return [
      { title: "Майбутні старти", data: upcoming },
      { title: "Завершені", data: past },
    ].filter((s) => s.data.length);
  }, [registrations]);

  if (status === "signedOut") {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ ...readable, flexGrow: 1, paddingBottom: clearance }}>
        <SignInPrompt title="Ваш кабінет Фартлек" description="Увійдіть, щоб бачити свої реєстрації та відкривати квитки з QR-кодом." />
      </ScrollView>
    );
  }

  const waiting = status === "loading" && registrations.length === 0;
  const failed = (status === "error" || status === "unavailable") && registrations.length === 0;
  const email = account?.email ?? session?.user.email ?? "";

  return (
    <SectionList
      sections={waiting || failed ? [] : sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <RegistrationRow registration={item} />}
      renderSectionHeader={({ section }) => (
        <View className="bg-background px-margin pb-stack pt-inset">
          <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
            {section.title}
          </Text>
        </View>
      )}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={
        <View className="gap-inline px-margin pb-stack pt-stack">
          {account?.fullName ? <Text className="text-[17px] font-semibold text-foreground">{account.fullName}</Text> : null}
          {email ? <Text className="text-[15px] text-muted-foreground">{email}</Text> : null}
        </View>
      }
      ListEmptyComponent={
        waiting ? (
          <View>
            {[0, 1, 2].map((i) => (
              <StartRowSkeleton key={i} />
            ))}
          </View>
        ) : failed ? (
          <View className="items-center gap-item px-margin py-pause">
            <Text className="text-center text-[17px] font-semibold text-foreground">
              {status === "unavailable" ? "Реєстрації тут зараз недоступні" : "Не вдалося завантажити реєстрації"}
            </Text>
            {status === "error" ? (
              <Button variant="tinted" onPress={() => void reload()}>
                Спробувати ще раз
              </Button>
            ) : null}
          </View>
        ) : (
          <View className="items-center gap-item px-margin py-pause">
            <Text className="text-center text-[17px] font-semibold text-foreground">У вас ще немає реєстрацій</Text>
            <Text className="text-center text-[15px] text-muted-foreground">Після реєстрації на старт тут зʼявиться ваш квиток.</Text>
            <Button variant="tinted" onPress={() => router.navigate("/starts")}>
              Обрати старт
            </Button>
          </View>
        )
      }
      ListFooterComponent={
        <View className="items-center px-margin pt-group">
          <Button variant="ghost" onPress={() => void signOut()}>
            Вийти з акаунта
          </Button>
        </View>
      }
      stickySectionHeadersEnabled={false}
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
  );
}

function Separator() {
  return <View className="ml-[84px] mr-margin h-hairline bg-border" />;
}
