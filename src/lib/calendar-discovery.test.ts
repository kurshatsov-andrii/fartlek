import { describe, expect, it } from "vitest";
import { calendarCity, calendarCityKey, calendarCityOptions, calendarOrganizerKey, calendarOrganizerOptions, calendarDate, calendarDistance, matchesCalendarScope, sortCalendarMonths } from "./calendar-discovery";

describe("calendar discovery", () => {
  it("lists only recorded organizers for the selected season without duplicates or missing names", () => {
    const rows = [
      { organizer_name: "Твоя Пригода", event_date: "2027-04-17" },
      { organizer_name: " Твоя  Пригода ", event_date: "2027-06-04" },
      { organizer_name: "Running Atmosphere", event_date: "2027-01-01" },
      { organizer_name: "Old organizer", event_date: "2026-01-01" },
      { organizer_name: null, event_date: "2027-01-01" },
      { organizer_name: " ", event_date: "2027-01-01" },
    ];
    expect(calendarOrganizerOptions(rows, "2027", "uk").map((o) => o.label))
      .toEqual(["Твоя Пригода", "Running Atmosphere"]);
    expect(calendarOrganizerOptions(rows, "all", "uk")).toHaveLength(3);
  });
  it("preserves organizer filter identity when switching to English", () => {
    const rows = [{ organizer_name: "Твоя Пригода", event_date: "2027-04-17" }];
    const uk = calendarOrganizerOptions(rows, "2027", "uk")[0];
    const en = calendarOrganizerOptions(rows, "2027", "en")[0];
    expect(uk?.value).toBe("твоя пригода");
    expect(en?.value).toBe(uk?.value);
    expect(en?.label).toBe("Tvoia Pryhoda");
    expect(calendarOrganizerKey(" ТВОЯ  ПРИГОДА ")).toBe(uk?.value);
    expect(calendarOrganizerKey("Running Atmosphere")).not.toBe(uk?.value);
  });
  it("does not turn an unknown distance into a free-distance race", () => {
    expect(calendarDistance(null, "uk")).toBe("Не зазначено");
    expect(calendarDistance("21,1 км", "uk")).toBe("21,1 км");
  });
  it("includes Kharkiv venues in the city calendar", () => expect(matchesCalendarScope("Харків, Саржин Яр", "kharkiv")).toBe(true));
  it("excludes other cities from Kharkiv", () => expect(matchesCalendarScope("Вінниця, Центральний парк", "kharkiv")).toBe(false));
  it("does not invent a city for missing locations", () => expect(matchesCalendarScope(null, "kharkiv")).toBe(false));
  it("lists month filter options from January of the newest season", () => {
    expect(sortCalendarMonths(["2027-12", "2027-01", "2026-05", "2027-06", "2027-01"])).toEqual([
      "2027-01", "2027-06", "2027-12", "2026-05",
    ]);
  });
  it("includes the poster's Bishkin Trail without inventing Kharkiv as its venue", () => {
    expect(matchesCalendarScope("Бішкін", "kharkiv", 'Джерело: афіша «Календар стартів Харкова 2027» на сторінці https://fartlek.com.ua/calendar/kharkiv.')).toBe(true);
    expect(matchesCalendarScope("Бішкін", "kharkiv")).toBe(false);
  });
  it("preserves the VINNYTSIA RUN May 23 2027 date", () => expect(calendarDate("2027-05-23", "en-US")).toContain("May 23, 2027"));
  it("preserves the September 5 2027 date", () => expect(calendarDate("2027-09-05", "en-US")).toContain("September 05, 2027"));
  it("includes Vinnytsia venues in the Vinnytsia calendar", () => {
    expect(matchesCalendarScope("Вінниця, Центральний парк", "vinnytsia")).toBe(true);
  });
  it("excludes other cities and Kharkiv season posters from Vinnytsia", () => {
    expect(matchesCalendarScope("Харків, Саржин Яр", "vinnytsia")).toBe(false);
    expect(matchesCalendarScope("Бішкін", "vinnytsia", 'Джерело: афіша «Календар стартів Харкова 2027»')).toBe(false);
    expect(matchesCalendarScope(null, "vinnytsia")).toBe(false);
  });
  it("takes the settlement out of a free-text location", () => {
    expect(calendarCity("Кривий Ріг, Дніпропетровська")).toBe("Кривий Ріг");
    expect(calendarCity("с. Пилипець, Міжгірський р-н")).toBe("Пилипець");
    expect(calendarCity("Мала Річка, Львівська область")).toBe("Мала Річка");
    expect(calendarCity("Одеса")).toBe("Одеса");
  });
  it("prefers the named town over the region it sits in", () => {
    expect(calendarCity("Львівська обл. м. Пустомити 'Озерний край '")).toBe("Пустомити");
    expect(calendarCity("Львівська обл. м.Пустомити 'Озерний край '")).toBe("Пустомити");
    expect(calendarCity("На околиці міста Суми")).toBe("Суми");
  });
  it("falls back to a known city when the first phrase names a venue", () => {
    expect(calendarCity("стадіон “Динамо”, Львів")).toBe("Львів");
  });
  it("does not invent a city for a worldwide or missing location", () => {
    expect(calendarCity("По всій Україні")).toBeNull();
    expect(calendarCity(null)).toBeNull();
  });
  it("treats both apostrophes as the same city", () => {
    expect(calendarCityKey(calendarCity("Кам’янець-Подільський, Хмельницька область")))
      .toBe(calendarCityKey(calendarCity("Кам'янець-Подільський, Хмельницька")));
  });
  it("lists city filter options from the calendar records in alphabetical order", () => {
    const options = calendarCityOptions([
      { city: calendarCity("Кривий Ріг, Дніпропетровська") },
      { city: calendarCity("Кривий Ріг") },
      { city: calendarCity("Одеса") },
      { city: calendarCity("Житомир") },
      { city: null },
    ], "uk");
    expect(options.map((o) => o.label)).toEqual(["Житомир", "Кривий Ріг", "Одеса"]);
    expect(options[1]?.count).toBe(2);
  });
  it("shows city filter options transliterated in English", () => {
    const options = calendarCityOptions([{ city: calendarCity("Київ, ВДНГ") }], "en");
    expect(options[0]?.label).toBe("Kyiv");
  });
  it("sorts English city filter options alphabetically by their transliterated name", () => {
    const options = calendarCityOptions([
      { city: calendarCity("Ясіня, Закарпатська область") },
      { city: calendarCity("Київ, ВДНГ") },
      { city: calendarCity("Харків, Саржин Яр") },
    ], "en");
    expect(options.map((o) => o.label)).toEqual(["Kharkiv", "Kyiv", "Yasinia"]);
  });
  it("names the city instead of the words around it", () => {
    expect(calendarCity("старт під Києвом, Київ, Київська")).toBe("Київ");
  });
  it("keeps a person's name out of the city list", () => {
    expect(calendarCity("Вінниця, Вінницька, Центральний міський парк ім. М. Леонтовича, площа перед ККЗ «Райдуга»"))
      .toBe("Вінниця");
  });
  it("counts a start held under a city as that city", () => {
    expect(calendarCity("старт під Києвом")).toBe("Київ");
    expect(calendarCity("Екстремальний триатлон KYIVMAN, старт під Києвом")).toBe("Київ");
    expect(calendarCity("старт біля Львова")).toBe("Львів");
    expect(calendarCityOptions([{ city: calendarCity("старт під Києвом") }], "uk").map((o) => o.label))
      .toEqual(["Київ"]);
  });
  it("keeps a town that only sits in the same region on its own", () => {
    expect(calendarCity("Вишгород, Київська область")).toBe("Вишгород");
    expect(calendarCity("Біла Церква, вхід в парк «Олександрія»")).toBe("Біла Церква");
  });
  it("keeps the named city when the same line also says where it is held", () => {
    expect(calendarCity("Одеса, біля пам’ятника Дюку де Рішельє")).toBe("Одеса");
    expect(calendarCity("Львів, старт під Києвом")).toBe("Львів");
  });
  it("does not turn a broken record into a city", () => {
    expect(calendarCity("<h1>10000000000000</div>````--")).toBeNull();
  });
});