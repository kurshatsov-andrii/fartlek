import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { needsPayment, paymentLabel } from "@/lib/registrations";
import { dayOf, weekdayOf } from "@/lib/starts";
import { numerals } from "@/lib/theme";
import type { Registration } from "@/lib/use-registrations";

/** One registration in the cabinet: the date, the start, the distance and the bib number; a tap opens the ticket. */
export function RegistrationRow({ registration: r }: { registration: Registration }) {
  const router = useRouter();
  const month = r.date.slice(5, 7);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Квиток: ${r.title}, ${dayOf(r.date)}.${month}${r.bibNumber ? `, номер ${r.bibNumber}` : ""}`}
      onPress={() => router.push({ pathname: "/ticket/[id]", params: { id: r.id } })}
      className="min-h-[72px] flex-row items-center gap-item px-margin py-item active:bg-secondary"
    >
      <View className="w-[52px] items-center">
        <Text className="text-foreground" style={{ fontFamily: numerals, fontSize: 28, lineHeight: 34 }}>
          {dayOf(r.date)}
        </Text>
        <Text className="text-[13px] text-muted-foreground">{`${month} · ${weekdayOf(r.date)}`}</Text>
      </View>
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{r.title}</Text>
        {r.distance ? (
          <Text className="text-[15px] leading-[20px] text-muted-foreground" numberOfLines={1}>
            {r.distance}
          </Text>
        ) : null}
        {needsPayment(r.status) ? <Text className="text-[13px] font-semibold leading-[18px] text-primary">{paymentLabel(r.status)}</Text> : null}
      </View>
      {r.bibNumber ? (
        <Text className="text-foreground" style={{ fontFamily: numerals, fontSize: 22, lineHeight: 28 }}>
          {r.bibNumber}
        </Text>
      ) : null}
    </Pressable>
  );
}
