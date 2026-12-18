# Roadmap

## Spartan Ukraine 2027
- [x] Add the four supplied Kyiv, Bukovel and Kryukivshchyna starts with exact dates, distances and obstacle counts.
- [x] Show obstacle counts in English and place Kryukivshchyna on the map; verified four calendar rows and all three city panels in the browser, seven focused tests and build OK.

## Calendar action link label
- [x] Keep "Перейти" / "Open" for starts that open an external page and "Деталі" / "Details" for starts with a page on the platform.
- [x] Point the IV SEASIDE MARATHON ODESA calendar row at its own platform page instead of the organizer's site, like every other start published from the telegram channel.
- [x] Verified in the browser in both languages: the marathon row shows "Деталі" / "Details" opening the platform page, the two organizer-site rows show "Перейти" / "Open"; 156 tests passed, build OK.

## Triton Events Odesa 2027
- [x] Add four multisport stages and their separate running starts on January 17, February 14, March 14 and May 9, preserving all supplied leg distances and the paired final relay.
- [x] Verified eight real records, exact dates, distances and translated labels in national/Odesa calendars and the Odesa map panel in both languages; no page errors, build OK.

## Calendar organizer filter
- [x] Add alphabetically sorted organizer options from published calendar records, combined with the existing filters in both languages.
- [x] Verified Running Atmosphere (12 starts), combined city/month selection (1 start), preserved selection in English, Khust-specific options and mobile Tvoia Pryhoda (6 starts) without overflow or page errors; 26 calendar regression tests passed, build OK.

## Calendar city names
- [x] Prefer a known settlement over the words around it, so a park's patronymic never becomes a city; with no city named, an explicit "під <містом>" phrase names the city. Suburbs are not folded into a bigger city.
- [x] Verified in the browser: the city list dropped the two bogus entries (29 → 27), "Київ" shows 6 starts including the KYIVMAN one, the English list is transliterated, no page errors; 23 module tests and the full 153-test suite passed.
- [x] Sort the city dropdown alphabetically in the current language instead of by how often a city appears; 154 tests passed and the browser shows both the Ukrainian and English lists in A→Z order.

## Calendar city filter
- [x] Add a city dropdown to the calendar built from the locations the records themselves carry, in both languages; 17 module tests and the full 147-test suite passed.
- [x] Verified in the browser: 29 cities listed, "Кривий Ріг" narrows 12 rows to only Kryvyi Rih starts, city + month combine, English shows transliterated names, no page errors.

## Administrator partner editor
- [x] Move the six existing partners to durable storage and connect public pages without changing their content or SEO overrides; public desktop/mobile pages, logos and guest access verified.
- [x] Add an administrator-only editor for partner details, bilingual text, logos and links; use the existing admin-protected image storage because new public buckets are blocked by workspace policy.
- [x] Run adding/editing, failure-preservation and permission regression tests (13 passed); build OK.
- [ ] Verify adding/editing through the signed-in UI — test-account creation was refused by an existing account constraint; no existing user's account was changed.

## Automatic article translations
- [x] Translate the requested Fartlek Run 6 blog post and Run Kharkiv tip; both language switches verified in the browser without page errors.
- [x] Automatically translate new, changed and untranslated blog posts and tips on save; preserve originals and form on failure; 9 regression tests passed.
- [ ] Verify a live administrator save — requester account is not an administrator and redirects to profile completion; temporary test-user creation failed. No account or profile was changed.

## Event registration announcement
- [x] Add optional opening-soon announcement; public desktop/mobile page verified with no registration submit button, 24 tests passed.
- [ ] Verify editor save end-to-end — requesting account is redirected to required profile completion; no profile data changed.
- [x] Publish Kharkiv Half Marathon with registration expected; live URL returns HTTP 200 with unique title and no noindex, sitemap includes event; website publication requested. Google indexing remains Google's decision.

## Mobile loading performance
- [x] Add responsive managed poster delivery, tiny backdrops and blog thumbnails; defer administrator SEO tools for public visitors and move font loading out of the CSS import chain
- [x] Verify real EKIDEN mobile search and detail navigation, archive poster loading and overflow without page errors; 8 tests passed, build OK; measured EKIDEN delivery 126,354 → 25,398 bytes (79.9% smaller); a new published Lighthouse score remains unmeasured

## Unified Starts catalog
- [x] Include public Fartlek events in the same Starts cards, filters and upcoming/completed lists with source-aware links and planner actions
- [x] Verified real EKIDEN and Bilka search results alongside external starts, event navigation and mobile layout without page errors; 22 regression tests passed; build OK

## Ticket team name
- [x] Show the saved team name on the ticket and PDF, and use the team identity for the starting bib and QR
- [x] Verify the real EKIDEN team ticket, PDF template and bib preview; three identity regression tests passed

## Structured data screenshot audit
- [x] Audit the seven requested schema types across public content pages
- [x] Add route-owned SportsClub and organizer ProfilePage, extend public breadcrumbs, use BlogPosting and sourced article dates; remove browser-only club/organizer schemas and invented event organizers/venues
- [x] Verify 29 real public pages in initial HTML, club/organizer navigation without duplicate schemas or browser errors, tip publication date and 10 regression tests; build OK

## Claude site discovery
- [x] Update the public AI-readable overview with current canonical pages and factual limits; explicitly allow Claude search and user retrieval crawlers without changing authentication
- [x] Verified all 33 canonical links return HTTP 200 in preview, exact UTF-8 overview and crawler rules, and FAQ HTML retrieval for both Claude agents; live homepage/calendar already accessible to Claude agents; build OK; publication and Claude web retrieval remain user actions, not guaranteed model knowledge

## FAQ page
- [x] Add /faq with exact requested metadata and 16 plain HTML questions/answers including the supplied 12 questions; footer and catalog navigation, initial HTML, desktop/320px layout verified without browser errors; build OK

## Unsaved forms across tabs and windows
- [x] Fix background authentication refresh resetting editors; hydrate club, organizer, profile, event and campaign forms by stable IDs
- [x] Audit other adding/editing forms for focus-triggered resets; keep initial auth loading separate from background refresh
- [x] Verify nine signed-in editor flows across tabs/windows and auth notifications without saving records; 23 tests passed and no browser errors

## Homepage start discovery
- [x] Show only populated upcoming categories; shared filters above sibling event and other-start sections; empty events hidden; Krayna search and marathon selection verified with real starts, 9 tests passed, desktop/mobile checked without page errors

## Starts page community block
- [x] Move "Бігова спільнота Харкова у Telegram" bar below the catalog and directly above "Завершені"; verified block order at 1280px and 393px, no page errors

## Homepage compact layout
- [x] Reduce oversized section spacing; move community and Partners above completed starts; show two latest blog articles with images and links; verified at 393px and 1280px, both images loaded and article link opened without page errors

## Features page refresh
- [x] Describe saved starts, comparisons, opt-in reminders, guest likes, registration information and city calendars in Ukrainian and English; Ukrainian page and both participant/organizer tabs verified without browser errors (site currently Ukrainian-only)

## Category page recovery
- [x] Fix category rendering after completed-date changes; all 14 categories and marathon search verified with real records, no browser errors; 19 date/registration tests passed

## Vinnytsia calendar 2027
- [x] Add /calendar/vinnytsia using existing published starts, city filtering, metadata and sitemap
- [x] Verify VINNYTSIA RUN on May 23 and September 5, 2027 in the page and initial HTML (13 tests; desktop/mobile navigation checked)

## Visitor likes
- [x] Allow guests to like/unlike starts, persist browser identity, and verify shared counts and reloads (guest browser flow and identity test passed)

## SEO 2027 — current phase
- [x] Align homepage, calendar, Starts, map and category metadata for 2027; preserve historical dates and URLs
- [x] Add linked Kharkiv calendar using real records and the existing 2027 poster
- [x] Render calendar records and post-specific metadata for crawlers; verify sitemap and filters (123 URLs)
- [x] Verify public flows, initial HTML and 16 tests
- [x] /calendar/kharkiv indexed by Google (Submitted and indexed, crawled 18 Oct 2026) — no manual Request indexing needed
- [x] Import 16 Kharkiv 2027 starts from the owner's poster; preserve unknown prices and registration links
- [x] Verify imported starts in national and Kharkiv calendars (16 and 18 rows; 11 tests passed)
- [x] Request publication of updated pages for fartlek.com.ua (scheduled; completion not verified)
- [x] Check Google calendar indexing: /calendar indexed; /calendar/kharkiv unknown to Google; submit updated live sitemap (123 URLs, HTTP 204)
- [x] Calendar recrawls confirmed via URL Inspection: /calendar/kharkiv "Submitted and indexed" (18 Oct 2026)

## Saved starts, comparisons and opt-in reminders
- [x] Save platform events, external starts and calendar entries to a private account list
- [x] Compare up to three starts using current published information
- [x] Opt-in in-app reminders and calendar export with alarms; unknown times remain all-day dates
- [x] Verify signed-in saving, read-back, removal, comparisons and calendar downloads (18 tests; browser verified)

## Done
- [x] SiS partner banner: calendar above the add-event button and filters, upcoming start/event descriptions, and homepage Partners section
- [x] Calendar location: include city, region and venue from start descriptions
- [x] Show full event/start posters with image-derived backdrop in cards and detail pages
- [x] Custom domain fartlek.com.ua + www connected, primary set, redirects working
- [x] Mail on Mirohost preserved (info@fartlek.com.ua works)
- [x] 301 redirects for old pages published on fartlek.com.ua
- [x] sitemap.xml and robots.txt rewritten to fartlek.com.ua (source)
- [x] Owner published saved starts, likes, reminders and registration statuses to fartlek.com.ua (Oct 18 2026)

- [x] blog-images public download — accepted by owner as intended
- [x] Registration links removed from all finished events/starts (cards + detail pages)
- [x] "Онлайн" removed from start descriptions (stored SEO text + generator)
- [x] Kharkiv 2027 calendar poster replaced with owner's new image on /calendar
- [x] /calendar copy optimized for "забіги/пробіги України 2027" and "календар забігів України 2027"
- [x] Calendar page description spans full content width under the heading
- [x] Community intro (найбільша спільнота Харкова з 2026, 200+ учасників) on /about and /blog via shared CommunityIntro + FAQ first answer updated
- [x] /blog header description spans full content width on one line
- [x] Category pages (/category and every /category/<slug>) descriptions span full content width on one line
- [x] Category pages now list telegram starts alongside platform events, with the Starts page filters (search, month, distance, city, organizer, paid/free) via shared src/lib/start-filters.ts
- [x] "Найближчі події" button in the hero on phones/tablets (hidden from lg up) scrolls to the #events section
- [x] Mobile burger menu no longer repeats Старти/Календар/Мапа (they stay in the top bar only)

## Waiting on user
- [ ] "Біготрейл: Львів" (01.11.2026) — needs distance list, then publish
- [ ] Біготрейли Вінниця / Хмельницький / Тернопіль — no distances yet, unpublished
- [ ] Verify FAQ wording on /about (weekly runs — participant count confirmed)
- [x] /calendar quick year filter chips (Усі роки / 2026 / 2027) above search+filters; month dropdown narrows to chosen year

## Platform name replacement
- [x] Replace the old platform name with «Фартлек» in website text, metadata, structured data and email branding.
- [x] Replace saved public copy in SEO overrides, organizer profile, event organizer and founder testimonial; six real pages verified in browser without errors, seven structured-data tests passed, build OK.

## Admin starts ordering
- [x] Sort /admin/starts by the moment a start was added, newest first; event date only breaks ties within one insertion batch
- [x] Verify the backend query returns newest-added first against real records and 3 new regression tests (113 total passed), typecheck and build OK; administrator screen itself not opened in preview because the viewing account is not an administrator

## Remaining English pages
- [x] Translate Privacy, User Agreement, Public Offer and Results including chart labels
- [x] Correct English brand headings on About; verified all five real pages in English, Ukrainian restoration, three charts and mobile legal page without overflow or browser errors

## English start translations
- [x] Add editable English start fields and an administrator-only automatic translation action
- [x] Show saved English title, description, location and metadata on the Starts listing and start details, falling back to Ukrainian when absent
- [x] Test translation fallback and verify the public English page, English listing search, edited translation storage and 116 regression tests
- [x] Translate the currently viewed Dnipro E-RUN start and verify language switching, English metadata, catalog search and Ukrainian restoration in the browser
- [x] Translate all 87 published starts into English, preserve Ukrainian originals, clean invalid SEO snippets and verify full database coverage
- [ ] Verify the administrator translation button in the live editor — the existing administrator account was not approved for browser testing; no test user was created

## Features page refresh
- [x] Add the new participant group «Спільнота, матеріали та цифри» with English site version, tips, blog, reviews, Fartlek in numbers, FAQ, video guide, runner survey and partner offers
- [x] Add organizer cards for the «For organizers» landing page and the English event version, in both languages; verified both tabs in the browser with no page errors

## Amazfit partner
- [x] Add AMAZFIT as a fourth partner card with its own page, Ukrainian and English copy, and the owner's supplied logo; /partners and /partners/amazfit verified in both languages without page errors.

## Fartlek Telegram channels on the site
- [x] Add the public @fartlekua channel and the @aigurtfartlek running-music channel to the homepage community block, the footer, the contacts and about pages, and the organization structured data.
- [x] Verified in the browser in both languages: three community cards, three footer pills, new contacts cards and about buttons all open the right addresses; 160 tests passed, build OK.

## NGO section («ГО»)
- [x] Add the «ГО» main-menu item, the /go landing page with a contents list and six sub-pages (membership, chapters, events, volunteering, partners, reports) in Ukrainian and English
- [x] Let the administrator edit every NGO page in the admin panel, with automatic English translation of changed text
- [x] Verified all seven pages in the browser in both languages, one-row menu at 1280 px and phone layout without overflow; tests and typecheck pass
- [ ] Verify saving in the live administrator editor — no administrator session was available for browser testing

## Мобільний застосунок Фартлек (iOS та Android)

Спільні акаунти й дані з сайтом. Телефон читає дані лише через операції в `src/routes/api/public/` (`expo/lib/api.gen.ts`).

- [x] Календар стартів із пошуком і фільтром за видом
- [x] Схематична мапа України з містами стартів
- [x] Сторінка старту з афішею, описом і переходом до реєстрації
- [x] Вхід у застосунку (email і пароль); створення акаунта й відновлення пароля — на сайті (реєстрація вимагає captcha)
- [x] Збережені старти (ті самі, що на сайті)
- [x] Кабінет: реєстрації та квитки з QR (квиток перевірено лише на зразкових даних — у тестовому акаунті немає реєстрацій)
- [x] Реєстрація на подію в застосунку: дистанція, учасник, промокод; оплата відкривається із застосунку (сама відправка реєстрації й оплата на справжній події не перевірені, щоб не створювати зайвих записів)
- [ ] Реєстрація в застосунку: естафетні команди, доставка стартового пакета, додавання нового учасника, підписання згоди — поки на сайті
- [ ] Видалення акаунта в застосунку й сторінка політики конфіденційності — вимога App Store та Google Play
- [x] Власна іконка застосунку з логотипа «Фартлек»
- [ ] Англійська мова в застосунку
- [ ] Записати правило про застосунок в AGENTS.md, коли там зʼявиться місце
- [x] Публічні операції з простроченим токеном відповідають як гостю
- [x] Вхід через Google у застосунку (кнопка і початок входу перевірені в Quick view; повний вхід на телефоні не перевірено)
- [ ] Вхід через Apple у застосунку — чекає на рішення власника: у застосунку він можливий лише з власними даними Apple-розробника, а сайт працює на керованих Lovable; App Store очікує Apple поруч із Google
- [ ] Опублікувати проєкт, щоб нові операції застосунку запрацювали на основному сайті
- [x] Перевірка промокодів: відмова знижки пояснюється до відкриття оплати; повна знижка підтверджується як безкоштовна реєстрація для сайту й застосунку. 176 тестів сайту та 11 тестів застосунку пройшли; обидва сценарії перевірено в Quick view на зразкових даних без створення реєстрацій чи списання коштів. Справжній платіж і застосування промокоду на реальній реєстрації не перевірені.
