import { useRouter } from "expo-router";

import { EmptyState } from "@/components/native";

/** What a tab shows to someone who is not signed in: what waits behind sign-in and the way there. */
export function SignInPrompt({ title, description }: { title: string; description: string }) {
  const router = useRouter();
  return <EmptyState title={title} description={description} action={{ label: "Увійти", onPress: () => router.push("/sign-in") }} />;
}
