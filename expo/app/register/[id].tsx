import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { checkPromoCode, getRegistrationOptions, registerForEvent, startPayment, type GetRegistrationOptionsOutput } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { BackendUnavailableError } from "@/lib/lovable-api";
import { amountDue, canPick, consentSigned, firstPickable, money, problemText } from "@/lib/registration";
import { longDate } from "@/lib/starts";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useCabinet } from "@/lib/use-registrations";

type Options = GetRegistrationOptionsOutput;
type Distance = Options["distances"][number];

const distanceNote = (d: Distance) =>
  d.siteOnly ? "Естафета — реєстрація команди на сайті" : d.spotsLeft === 0 ? "Місць немає" : d.spotsLeft !== null && d.spotsLeft <= 20 ? `Залишилося місць: ${d.spotsLeft}` : null;

/** One choice in a list where exactly one is taken; the whole row is the target. */
function ChoiceRow({ title, note, trailing, selected, disabled, first, onPress }: { title: string; note?: string | null; trailing?: string; selected: boolean; disabled?: boolean; first: boolean; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <View>
      {first ? null : <View className="h-hairline bg-border" />}
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: selected, disabled: Boolean(disabled) }}
        aria-checked={selected}
        disabled={disabled}
        onPress={onPress}
        className={`min-h-[56px] flex-row items-center gap-item py-item active:opacity-70 ${disabled ? "opacity-50" : ""}`}
      >
        <SymbolView {...symbolProps(selected ? "checkmark.circle.fill" : "circle", selected ? {} : { android: "radio_button_unchecked" })} size={24} tintColor={selected ? c.primary : c.mutedForeground} style={{ width: 24, height: 24 }} />
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] text-foreground">{title}</Text>
          {note ? <Text className="text-[13px] text-muted-foreground">{note}</Text> : null}
        </View>
        {trailing ? <Text className="text-[15px] text-muted-foreground">{trailing}</Text> : null}
      </Pressable>
    </View>
  );
}

/** The consent in full, opened before it can be ticked; accepting it here is the participant's signature. */
function ConsentSheet({ visible, consent, participant, event, date, onAccept, onClose }: { visible: boolean; consent: Options["consent"]; participant: string; event: string; date: string; onAccept: () => void; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-background">
        <ScrollView contentContainerStyle={{ ...readable, paddingTop: Platform.OS === "ios" ? 24 : insets.top + 16, paddingBottom: 24 }}>
          <View className="gap-group px-margin">
            <Text accessibilityRole="header" className="text-[20px] font-bold leading-[26px] text-foreground">
              {consent.title}
            </Text>
            <View className="gap-inline">
              <Text className="text-[17px] leading-[22px] text-foreground">Учасник: {participant}</Text>
              <Text className="text-[17px] leading-[22px] text-foreground">Захід: {event}</Text>
              <Text className="text-[17px] leading-[22px] text-foreground">Дата: {longDate(date)}</Text>
            </View>
            <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{consent.intro}</Text>
            {consent.clauses.map((clause, i) => (
              <View key={clause.title} className="gap-inline">
                <Text className="text-[17px] font-semibold leading-[22px] text-foreground">
                  {i + 1}. {clause.title}
                </Text>
                <Text className="text-[16px] leading-[23px] text-foreground">{clause.text}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
        <View className="bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
          <View style={readable} className="gap-stack">
            <Button className="min-h-[52px]" onPress={onAccept}>
              Ознайомився(-лася) і погоджуюсь
            </Button>
            <Button variant="ghost" onPress={onClose}>
              Закрити
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function RegisterScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session, loading: sessionLoading } = useSession();
  const { reload: reloadCabinet } = useCabinet();
  const [options, setOptions] = useState<Options | null>(null);
  const [problem, setProblem] = useState<"missing" | "error" | "unavailable" | null>(null);
  const [distanceId, setDistanceId] = useState<string | null>(null);
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<{ code: string; distanceId: string; discount: number } | null>(null);
  const [promoNote, setPromoNote] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [completed, setCompleted] = useState<{ id: string; note: string } | null>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const signedIn = Boolean(session);

  const load = useCallback(() => {
    if (!id || !signedIn) return;
    setProblem(null);
    getRegistrationOptions({ id }).then(
      (next) => {
        setOptions(next);
        setDistanceId((current) => current ?? firstPickable(next.distances)?.id ?? null);
        setParticipantId((current) => current ?? next.participants[0]?.id ?? null);
        setEmergencyName((current) => current || next.consent.emergencyName);
        setEmergencyPhone((current) => current || next.consent.emergencyPhone);
      },
      (error: unknown) => {
        const status = (error as { status?: number }).status;
        setProblem(error instanceof BackendUnavailableError ? "unavailable" : status === 404 || status === 400 ? "missing" : "error");
      },
    );
  }, [id, signedIn]);
  useEffect(load, [load]);

  const distance = options?.distances.find((d) => d.id === distanceId) ?? null;
  const participant = options?.participants.find((p) => p.id === participantId) ?? null;
  const already = Boolean(distance && participant?.registeredDistanceIds.includes(distance.id));
  const discount = promo && distance && promo.distanceId === distance.id ? promo.discount : 0;
  const due = distance ? amountDue(distance.price, discount) : 0;
  const paid = Boolean(distance && distance.price > 0);
  const blocked = !options ? null : !options.open ? "Реєстрацію на цю подію зараз закрито." : options.eventFull ? "На цій події вже немає вільних місць." : null;
  const canEnter = Boolean(options && !blocked && options.profileComplete && distance && canPick(distance) && participant && !already);
  const signed = consentSigned({ accepted, emergencyName, emergencyPhone });
  const ready = canEnter && signed;

  async function applyPromo() {
    const value = code.trim();
    if (!id || !distance || !value || checking) return;
    setChecking(true);
    setPromoNote(null);
    try {
      const result = await checkPromoCode({ id, distanceId: distance.id, code: value });
      if (result.valid) {
        setPromo({ code: value, distanceId: distance.id, discount: result.discount });
        tick();
      } else {
        setPromo(null);
        setPromoNote("Цей промокод не діє для вибраної дистанції");
      }
    } catch {
      setPromoNote("Не вдалося перевірити промокод. Спробуйте ще раз");
    } finally {
      setChecking(false);
    }
  }

  async function submit() {
    if (!id || !distance || !participant || busy || completed) return;
    setBusy(true);
    setRefusal(null);
    try {
      if (!signed) return;
      const result = await registerForEvent({
        id,
        distanceId: distance.id,
        participantId: participant.id,
        consent: { accepted: true, emergencyName: emergencyName.trim(), emergencyPhone: emergencyPhone.trim() },
        ...(discount > 0 && promo ? { promoCode: promo.code } : {}),
      });
      success();
      if (discount > 0 && promo && !result.promoApplied) {
        setPromo(null);
        setPromoNote("Промокод не застосовано");
        setCompleted({ id: result.registrationId, note: `Реєстрацію створено, але промокод уже не діє. До сплати — ${money(distance.price)}. Оплату можна відкрити з квитка.` });
        await reloadCabinet();
        return;
      }
      if (result.needsPayment) {
        try {
          const payment = await startPayment({ id: result.registrationId });
          await WebBrowser.openBrowserAsync(payment.url);
        } catch {
          // The registration exists; its ticket offers payment again.
        }
      }
      await reloadCabinet();
      router.replace(`/ticket/${result.registrationId}`);
    } catch (error) {
      setRefusal(problemText(error, "Не вдалося зареєструватися. Перевірте зʼєднання і спробуйте ще раз"));
      load();
    } finally {
      setBusy(false);
    }
  }

  const screen = (
    <Stack.Screen
      options={{
        headerShown: true,
        title: "Реєстрація",
        headerBackButtonDisplayMode: "minimal",
        headerShadowVisible: false,
        headerTintColor: c.foreground,
        headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
      }}
    />
  );

  if (!sessionLoading && !signedIn) {
    return (
      <View className="flex-1 bg-background">
        {screen}
        <View className="items-center gap-item px-margin py-pause">
          <Text className="text-center text-[17px] font-semibold text-foreground">Увійдіть, щоб зареєструватися</Text>
          <Text className="text-center text-[15px] text-muted-foreground">Реєстрація зʼявиться у вашому кабінеті тут і на сайті.</Text>
          <Button className="min-h-[52px] self-stretch" onPress={() => router.push("/sign-in")}>
            Увійти
          </Button>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        {screen}
        <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...readable, paddingBottom: 120 + insets.bottom }}>
          {options ? (
            <View className="gap-group px-margin pt-inset">
              <View className="gap-inline">
                <Text accessibilityRole="header" className="text-[22px] font-bold leading-[28px] text-foreground">
                  {options.title}
                </Text>
                <Text className="text-[15px] text-muted-foreground">{longDate(options.date)}</Text>
              </View>
              {blocked ? <Text className="text-[17px] leading-[22px] text-foreground">{blocked}</Text> : null}
              {!blocked && !options.profileComplete ? (
                <View className="gap-item">
                  <Text className="text-[17px] leading-[22px] text-foreground">Щоб зареєструватися, заповніть у профілі імʼя, дату народження, стать і місто.</Text>
                  <Button variant="tinted" onPress={() => void WebBrowser.openBrowserAsync(options.profileUrl).then(load)}>
                    Заповнити профіль на сайті
                  </Button>
                </View>
              ) : null}
              {!blocked && options.profileComplete ? (
                <>
                  <View className="gap-item">
                    <Text className="text-[17px] font-semibold text-foreground">Дистанція</Text>
                    <View accessibilityRole="radiogroup">
                      {options.distances.map((d, i) => (
                        <ChoiceRow
                          key={d.id}
                          first={i === 0}
                          title={d.name}
                          note={distanceNote(d)}
                          trailing={d.price > 0 ? money(d.price) : "безкоштовно"}
                          selected={d.id === distanceId}
                          disabled={!canPick(d)}
                          onPress={() => {
                            tick();
                            setDistanceId(d.id);
                            setRefusal(null);
                          }}
                        />
                      ))}
                    </View>
                    {options.distances.some((d) => d.siteOnly) ? (
                      <Button variant="ghost" onPress={() => void WebBrowser.openBrowserAsync(options.eventUrl)}>
                        Зареєструвати команду на сайті
                      </Button>
                    ) : null}
                  </View>
                  <View className="gap-item">
                    <Text className="text-[17px] font-semibold text-foreground">Учасник</Text>
                    <View accessibilityRole="radiogroup">
                      {options.participants.map((p, i) => (
                        <ChoiceRow
                          key={p.id}
                          first={i === 0}
                          title={p.name}
                          note={distance && p.registeredDistanceIds.includes(distance.id) ? "Уже зареєстровано на цю дистанцію" : p.isSelf ? "Це ви" : null}
                          selected={p.id === participantId}
                          onPress={() => {
                            tick();
                            if (p.id !== participantId) setAccepted(false);
                            setParticipantId(p.id);
                            setRefusal(null);
                          }}
                        />
                      ))}
                    </View>
                    <Button variant="ghost" onPress={() => void WebBrowser.openBrowserAsync(options.profileUrl).then(load)}>
                      Додати учасника на сайті
                    </Button>
                  </View>
                  {paid && options.hasPromoCodes ? (
                    <View className="gap-item">
                      <Text className="text-[17px] font-semibold text-foreground">Промокод</Text>
                      <View className="flex-row gap-stack">
                        <Input
                          className="flex-1"
                          value={code}
                          onChangeText={(value) => {
                            setCode(value);
                            setPromo(null);
                            setPromoNote(null);
                          }}
                          placeholder="Якщо маєте"
                          accessibilityLabel="Промокод"
                          autoCapitalize="characters"
                          autoCorrect={false}
                          returnKeyType="done"
                          onSubmitEditing={() => void applyPromo()}
                        />
                        <Button variant="tinted" disabled={!code.trim() || checking} onPress={() => void applyPromo()}>
                          {checking ? "Перевіряю…" : "Застосувати"}
                        </Button>
                      </View>
                      {discount > 0 ? <Text className="text-[15px] text-primary">Знижка {money(discount)}</Text> : promoNote ? <Text className="text-[15px] text-muted-foreground">{promoNote}</Text> : null}
                    </View>
                  ) : null}
                  <View className="gap-item">
                    <Text className="text-[17px] font-semibold text-foreground">Згода на участь</Text>
                    <Text className="text-[15px] leading-[20px] text-muted-foreground">
                      Перед реєстрацією учасник має підписати Згоду: вкажіть контактну особу на випадок екстреної ситуації, відкрийте Згоду й підтвердьте її.
                    </Text>
                    <Input value={emergencyName} onChangeText={setEmergencyName} placeholder="Імʼя контактної особи" accessibilityLabel="Імʼя контактної особи" autoCorrect={false} returnKeyType="next" />
                    <Input value={emergencyPhone} onChangeText={setEmergencyPhone} placeholder="Телефон контактної особи" accessibilityLabel="Телефон контактної особи" keyboardType="phone-pad" />
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: accepted }}
                      aria-checked={accepted}
                      accessibilityLabel="Згода на участь"
                      onPress={() => setConsentOpen(true)}
                      className="min-h-[56px] flex-row items-center gap-item py-item active:opacity-70"
                    >
                      <SymbolView
                        {...symbolProps(accepted ? "checkmark.square.fill" : "square", { android: accepted ? "check_box" : "check_box_outline_blank" })}
                        size={24}
                        tintColor={accepted ? c.primary : c.mutedForeground}
                        style={{ width: 24, height: 24 }}
                      />
                      <View className="flex-1 gap-inline">
                        <Text className="text-[17px] text-foreground">{accepted ? "Згоду підписано" : "Відкрити й підписати Згоду"}</Text>
                        <Text className="text-[13px] text-muted-foreground">{accepted ? "Натисніть, щоб перечитати" : "Обовʼязково для платних і безкоштовних подій"}</Text>
                      </View>
                      <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={c.mutedForeground} style={{ width: 18, height: 18 }} />
                    </Pressable>
                  </View>
                </>
              ) : null}
            </View>
          ) : problem ? (
            <View className="items-center gap-item px-margin py-pause">
              <Text className="text-center text-[17px] font-semibold text-foreground">
                {problem === "missing" ? "Цієї події вже немає" : problem === "unavailable" ? "Реєстрація тут зараз недоступна" : "Не вдалося завантажити дані для реєстрації"}
              </Text>
              {problem === "error" ? (
                <Button variant="tinted" onPress={load}>
                  Спробувати ще раз
                </Button>
              ) : null}
            </View>
          ) : (
            <View className="gap-item px-margin pt-inset">
              <View className="h-[28px] w-4/5 rounded-control bg-muted" />
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[56px] rounded-control bg-muted" />
              ))}
            </View>
          )}
        </ScrollView>
        {options && !blocked && options.profileComplete ? (
          <View className="absolute bottom-0 left-0 right-0 bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
            <View style={readable} className="gap-stack">
              {completed ? <Text className="text-center text-[15px] text-foreground">{completed.note}</Text> : refusal || already ? <Text className="text-center text-[15px] text-destructive">{refusal ?? "Цього учасника вже зареєстровано на цю дистанцію"}</Text> : canEnter && !signed ? <Text className="text-center text-[15px] text-muted-foreground">{accepted ? "Вкажіть контактну особу для Згоди" : "Щоб продовжити, відкрийте й підпишіть Згоду"}</Text> : null}
              {completed ? <Button className="min-h-[52px]" onPress={() => router.replace(`/ticket/${completed.id}`)}>Перейти до квитка</Button> : <Button className={`min-h-[52px] ${ready && !busy ? "" : "opacity-50"}`} disabled={!ready || busy} onPress={() => void submit()}>
                {busy ? "Реєструю…" : paid && due > 0 ? `Зареєструватися й оплатити ${money(due)}` : "Зареєструватися"}
              </Button>}
            </View>
          </View>
        ) : null}
        {options && participant ? (
          <ConsentSheet
            visible={consentOpen}
            consent={options.consent}
            participant={participant.name}
            event={options.title}
            date={options.date}
            onClose={() => setConsentOpen(false)}
            onAccept={() => {
              success();
              setAccepted(true);
              setConsentOpen(false);
            }}
          />
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}
