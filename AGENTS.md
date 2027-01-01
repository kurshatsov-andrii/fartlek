# Architecture rules

- Store partner content in public.partners; public SSR reads use a publishable client and writes require the administrator role plus RLS, so edited cards, details and SEO share durable data. Keep existing partner slugs stable and upload logos to the admin-protected partners folder in event-images.

- Translate blog/tip source fields through the shared administrator-only article translator before saving new, changed or untranslated content; save both languages together and preserve the form on failure.

- Deliver public storage posters through the managed image transformer with responsive widths and a tiny backdrop; keep original URLs unchanged and fall back to them on delivery errors so poster content remains available.
- Load the global SEO editor only after administrator identity is established so public visitors do not download editing tools.

- Normalize platform events and external starts through starts-catalog for the /starts listing; retain source IDs for planner actions and original detail links so one filterable catalog does not duplicate stored records.

- Resolve ticket team identity from the saved registration through ticket-identity; reuse it for ticket/PDF, QR and bib naming so relay teams do not inherit the account holder's name.

- Keep the AI-readable site overview in public/llms.txt with canonical absolute links and public-only facts; use live event pages for changing race details rather than duplicating schedules in the overview.

- Render /faq as server-rendered HTML question headings and visible answers, with exact route-owned metadata and no QAPage schema, so crawlers can read the content without JavaScript.

- Keep background auth refresh out of initial loading and hydrate editable forms by account/record IDs, not auth object identity, so tab/window changes cannot unmount forms or overwrite unsaved input.
- Run regression tests through the standalone Vitest config with React deduplication so browser-hook tests share the renderer's React instance without application server plugins.

- Keep guest likes separate from account likes, accessible only through token-scoped RPCs; aggregate both for public counts without exposing visitor identities.

- Persist saved start references and reminder opt-ins in user-owned rows with RLS; resolve current public data rather than storing snapshots so date edits remain current.
- Share start planner controls across listings and details; keep comparison selection session-local, and derive in-app reminders from Kyiv dates without polling jobs.
- Keep the planner context identity in a non-component module for React Refresh, and let shared navigation render without planner state on fallback pages.
- Export unknown start times as all-day calendar entries and only add alarms on explicit reminder opt-in so calendar exports never invent start times.
- Let signed-in users browse start discovery and planner pages without completing registration profile fields; those fields remain required by the existing registration flow.

- Enrich calendar locations in the shared calendar-location formatter using linked published start descriptions; keep stored records unchanged so edits and synchronization remain independent of display.

- Use the shared EventPoster component for public event/start posters so the original remains fully visible and an image-derived backdrop fills unused space consistently.

- Keep the SiS offer in a shared configuration and banner component so partner links and discounts stay consistent across placements.
- Keep the sports-insurance block in a shared configuration and banner component so the strahovki.kh.ua anchors stay identical across every placement.

- Keep start-listing filter facets (distance buckets, city detection, month matching, category-to-sport mapping) in the shared start-filters module so the Starts page and category pages filter identically.
- Derive calendar city filter options from the records' own locations through the shared calendarCity helper in calendar-discovery, preferring a known settlement over surrounding words and resolving an explicit "під <містом>" phrase to that city, and sort the options alphabetically in the current language, so the city list always matches what is actually published and is easy to scan.
- Use populated year-month pairs for the Starts month selector and clear incompatible month selections on year changes so different seasons never mix.
- Keep homepage discovery controls above sibling event and external-start sections; derive category availability from upcoming records in both catalogs so empty categories and empty event results do not mislead visitors.

- Keep discovery-page metadata in discovery-seo and use it in both route heads and page SEO so initial HTML and hydrated metadata agree.
- Reuse CalendarPage for national and city calendars with public-calendar Query data primed by loaders so crawlers and visitors see the same real records.
- Extend the shared calendar scope predicate for each city and reuse its public records without duplicating starts, so city pages remain current when records change.
- City calendar scoping includes explicitly attributed local season posters through source notes, without rewriting out-of-city venues as city locations.
- Keep calendar route variants as sibling leaf files under routes/calendar so the city calendar does not inherit a second calendar page or canonical.
- Format calendar date-only values in an explicit Kyiv timezone so browser and crawler timezones cannot shift race dates or month headings.
- Derive public blog-post metadata from published post fields and then apply per-path admin overrides so new posts do not inherit generic titles.
- Treat public metadata transport failures as optional fallback metadata and keep calendar data failures in a retryable page with navigation, so connectivity interruptions cannot blank public pages.- Derive registration state (open/expected/closed/cancelled/unknown) only in the shared registration-status module; external starts stay "unknown" until an admin confirms a status, so the site never claims registration is open without a source.
- Detect date-change and registration-opened reminders by comparing current public data with the acknowledged values on the user's saved row; reminders stay opt-in and in-app.
- Store an optional expected registration state on platform events and resolve it with the shared registration-status helper so undated opening announcements stay consistent in event details, the Starts catalog and saved starts.
- A start counts as finished from its own start date (the day before is still a registration day); decide finished/upcoming splits, register-button hiding and the SiS banner with the shared helpers in src/lib/event-date, never raw date comparisons. Use isEventCompleted, which honors the registration_open_until column (events, telegram_starts, calendar_events): while today <= that date the start stays upcoming and registration remains open, even after the event date itself; an explicit closed/cancelled state still wins.

- Keep running-tip categories in the shared tips module as fixed slugs so the /tips filter, category pages, admin form and sitemap stay aligned.
- Render running-tip plain text with the shared linkify helper so pasted links are clickable in both initial HTML and the browser without interpreting raw HTML.
- Build JSON-LD structured data only with the shared builders in src/lib/jsonld.ts and emit it via route head() scripts (SSR), not via the client-side SEO component, so crawlers see Event/Organization/BreadcrumbList markup in the initial HTML without duplicates. Model clubs as SportsClub (a SportsOrganization subtype), organizer profiles as ProfilePage with an Organization mainEntity, and include only sourced names, locations, organizers and publication dates.

- Keep English legal documents as trusted static translations selected with the existing language picker; preserve Ukrainian clauses and payment details so switching language never changes the agreement.

- Derive calendar organizer options in calendar-discovery with source-language keys, so language switches preserve the selected organizer.

- Keep the participation consent text and version in the shared consent-terms module and sign it before the registration row is created on both the site and the phone API, so every entry has the same consent regardless of price or surface.
- Take the current season and its year choices from the shared season module for calendar, starts and map listings, so past years appear only among completed starts and the year control shows only when several seasons are published.
