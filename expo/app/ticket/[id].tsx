import { Stack, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Platform, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { QrCode } from "@/components/QrCode";
import { Button } from "@/components/ui/Button";
import { startPayment } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { problemText } from "@/lib/registration";
import { needsPayment, paymentLabel } from "@/lib/registrations";
import { longDate } from "@/lib/starts";
import { numerals, useThemeColors } from "@/lib/theme";
import { useCabinet } from "@/lib/use-registrations";

export default function TicketScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { registrations, status, reload } = useCabinet();
  const ticket = registrations.find((r) => r.id === id);
  const unpaid = ticket ? needsPayment(ticket.status) : false;
  const qrSize = Math.min(280, width - 80);
  const [paying, setPaying] = useState(false);
  const [payProblem, setPayProblem] = useState<string | null>(null);

  async function pay() {
    if (!ticket || paying) return;
    setPaying(true);
    setPayProblem(null);
    try {
      const payment = await startPayment({ id: ticket.id });
      await WebBrowser.openBrowserAsync(payment.url);
      // The payment is confirmed on the server; the ticket shows it once the person is back.
      await reload();
    } catch (error) {
      setPayProblem(problemText(error, "Не вдалося відкрити оплату. Спробуйте ще раз"));
    } finally {
      setPaying(false);
    }
  }
  const facts = ticket
    ? [
        [ticket.teamName ? "Команда" : "Учасник", ticket.teamName ?? ticket.participant],
        ["Дистанція", ticket.distance || null],
        ["Початок", ticket.time],
        ["Місце", ticket.location],
        ["Оплата", paymentLabel(ticket.status)],
      ].filter((fact): fact is [string, string] => Boolean(fact[1]))
    : [];

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Квиток",
          headerBackButtonDisplayMode: "minimal",
          headerShadowVisible: false,
          headerTintColor: c.foreground,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ ...readable, paddingBottom: (ticket ? 128 : 32) + insets.bottom }}>
        {ticket ? (
          <View className="gap-group px-margin pt-inset">
            <View className="gap-inline">
              <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px] text-foreground">
                {ticket.title}
              </Text>
              <Text className="text-[17px] text-muted-foreground">{longDate(ticket.date)}</Text>
            </View>
            <View className="items-center gap-inset">
              {ticket.bibNumber ? (
                <View className="items-center">
                  <Text className="text-[15px] text-muted-foreground">Стартовий номер</Text>
                  <Text className="text-primary" style={{ fontFamily: numerals, fontSize: 68, lineHeight: 80 }}>
                    {ticket.bibNumber}
                  </Text>
                </View>
              ) : null}
              <QrCode value={ticket.qrPayload} size={qrSize} label="QR-код квитка" />
              <Text className="text-center text-[15px] text-muted-foreground">
                {unpaid ? "Квиток стане дійсним після оплати." : "Покажіть цей код під час отримання стартового пакета."}
              </Text>
            </View>
            <View>
              {facts.map(([label, value], i) => (
                <View key={label}>
                  {i ? <View className="h-hairline bg-border" /> : null}
                  <View className="min-h-[44px] flex-row gap-item py-item">
                    <Text className="w-[104px] text-[15px] text-muted-foreground">{label}</Text>
                    <Text className="flex-1 text-[15px] leading-[20px] text-foreground">{value}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : status === "loading" ? (
          <View className="items-center gap-inset px-margin pt-group">
            <View className="h-[28px] w-4/5 rounded-control bg-muted" />
            <View className="rounded-card bg-muted" style={{ width: qrSize, height: qrSize }} />
          </View>
        ) : (
          <View className="items-center gap-item px-margin py-pause">
            <Text className="text-center text-[17px] font-semibold text-foreground">
              {status === "signedOut"
                ? "Увійдіть, щоб відкрити квиток"
                : status === "ready"
                  ? "Цієї реєстрації немає у вашому кабінеті"
                  : "Не вдалося завантажити квиток"}
            </Text>
            {status === "error" ? (
              <Button variant="tinted" onPress={() => void reload()}>
                Спробувати ще раз
              </Button>
            ) : null}
          </View>
        )}
      </ScrollView>
      {ticket ? (
        <View className="absolute bottom-0 left-0 right-0 bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
          <View style={readable}>
            {payProblem ? <Text className="pb-stack text-center text-[15px] text-destructive">{payProblem}</Text> : null}
            {unpaid ? (
              <Button className={`min-h-[52px] ${paying ? "opacity-50" : ""}`} disabled={paying} onPress={() => void pay()}>
                {paying ? "Відкриваю оплату…" : "Оплатити"}
              </Button>
            ) : (
              <Button variant="tinted" className="min-h-[52px]" onPress={() => void WebBrowser.openBrowserAsync(ticket.ticketUrl)}>
                Відкрити квиток на сайті
              </Button>
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
}
