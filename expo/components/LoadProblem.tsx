import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

/** Shown in place of a list that could not load. */
export function LoadProblem({ unavailable, onRetry }: { unavailable: boolean; onRetry: () => void }) {
  return (
    <View className="items-center gap-item px-margin py-pause">
      <Text className="text-center text-[17px] font-semibold">
        {unavailable ? "Старти тут зараз недоступні" : "Не вдалося завантажити старти"}
      </Text>
      <Text className="text-center text-[15px] text-muted-foreground">
        {unavailable ? "У цьому перегляді немає звʼязку з сайтом Фартлек." : "Перевірте інтернет і спробуйте ще раз."}
      </Text>
      {unavailable ? null : (
        <Button variant="tinted" onPress={onRetry}>
          Спробувати ще раз
        </Button>
      )}
    </View>
  );
}
