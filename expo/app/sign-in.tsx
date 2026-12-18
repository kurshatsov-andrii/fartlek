import { Stack, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getSiteLinks } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signIn } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";

/** Says in plain words why sign-in did not work, without repeating the service's own wording. */
function problemOf(error: unknown): string {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("invalid login") || message.includes("invalid credentials")) return "Невірна пошта або пароль.";
  if (message.includes("not confirmed")) return "Спершу підтвердьте пошту за посиланням із листа.";
  return "Не вдалося увійти. Перевірте інтернет і спробуйте ще раз.";
}

export default function SignInScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const passwordRef = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [accountUrl, setAccountUrl] = useState<string | null>(null);

  useEffect(() => {
    getSiteLinks().then(
      (links) => setAccountUrl(links.accountUrl),
      () => {},
    );
  }, []);

  const submit = async () => {
    if (busy) return;
    const address = email.trim();
    if (!address || !password) {
      setProblem("Введіть пошту і пароль.");
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await signIn(address, password);
      if (router.canGoBack()) router.back();
      else router.replace("/account");
    } catch (error) {
      setProblem(problemOf(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Вхід",
          headerBackButtonDisplayMode: "minimal",
          headerShadowVisible: false,
          headerTintColor: c.foreground,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingBottom: insets.bottom + 32 }}
      >
        <View className="gap-group px-margin pt-inset">
          <Text className="text-[17px] leading-[22px] text-muted-foreground">Той самий акаунт, що й на сайті Фартлек.</Text>
          <View className="gap-item">
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="Електронна пошта"
              accessibilityLabel="Електронна пошта"
              keyboardType="email-address"
              textContentType="username"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
            <Input
              ref={passwordRef}
              value={password}
              onChangeText={setPassword}
              placeholder="Пароль"
              accessibilityLabel="Пароль"
              secureTextEntry
              textContentType="password"
              autoComplete="current-password"
              returnKeyType="go"
              onSubmitEditing={() => void submit()}
            />
            {problem ? (
              <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                {problem}
              </Text>
            ) : null}
            <Button className="min-h-[52px]" disabled={busy} onPress={() => void submit()}>
              {busy ? "Входимо…" : "Увійти"}
            </Button>
          </View>
          {accountUrl ? (
            <View className="gap-stack">
              <Text className="text-[15px] leading-[20px] text-muted-foreground">
                Немає акаунта або забули пароль? Це робиться на сайті. Якщо ви входите там через Google, спершу задайте пароль через «Забули пароль».
              </Text>
              <Button variant="tinted" onPress={() => void WebBrowser.openBrowserAsync(accountUrl)}>
                Відкрити сайт Фартлек
              </Button>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
