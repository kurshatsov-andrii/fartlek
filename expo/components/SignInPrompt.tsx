import { useRouter } from "expo-router";
import { Text, View } from "react-native";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/Button";

/** What a tab shows to someone who is not signed in: what waits behind sign-in and the way there. */
export function SignInPrompt({ title, description }: { title: string; description: string }) {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center gap-stack p-margin">
      <View className="mb-item">
        <Logo size={112} />
      </View>
      <Text accessibilityRole="header" className="text-center text-[22px] font-bold text-foreground">
        {title}
      </Text>
      <Text className="text-center text-[15px] leading-[20px] text-muted-foreground">{description}</Text>
      <Button className="mt-item" onPress={() => router.push("/sign-in")}>
        Увійти
      </Button>
    </View>
  );
}
