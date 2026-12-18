// The app's tabs, read by both tab layouts so the phone bars and Quick view cannot drift apart.
export const tabs = [
  { name: "starts", title: "Старти", sf: { default: "calendar", selected: "calendar" }, md: "calendar_month", web: "calendar_month" },
  { name: "map", title: "Мапа", sf: { default: "map", selected: "map.fill" }, md: "map", web: "map" },
  { name: "saved", title: "Збережені", sf: { default: "bookmark", selected: "bookmark.fill" }, md: "bookmark", web: "bookmark" },
  { name: "account", title: "Кабінет", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
] as const;

export const accent = "#ff6433";
export const accentTint = "#4a2416";
