# Changelog

## 2026-12-03 - Interactive training records in Pages

- Live set blocks now read the same persistent training cache/outbox as History, label pending uploads, and provide exercise-filtered logging and Use again through the existing editor. Blocks show up to eight records with History as the full view; snapshots remain separate. Refreshing a block preserves the surrounding writing canvas.

## 2026-12-03 - Durable local strength-set queue

- Added account-scoped IndexedDB training snapshots and create-set commands. Local commit happens before the form clears; upload confirmation, rejection and uncertain network outcomes remain distinct. Stable retry IDs survive reloads and the backend checks the expected account before applying commands. A Set sync disclosure exposes pending/rejected entries, retry and correction controls. Photos and other record mutations remain outside the queue.
- Added sign-out/export/restore guards for unresolved commands, cache cleanup at sign-out, and same-origin cross-tab notifications. Background uploads require an open app; first authentication and offline relaunch are not replaced by this increment. Remote snapshots refresh on use; an empty queue is never presented as full-account synchronization.
- Validation: six JS suites including queue recovery and local-submit cases pass; 54 Python checks pass, three hosted integration checks skip without credentials, and six HTTP checks remain blocked by Windows sockets. Browser/real IndexedDB and phone review are pending. See markdowns/LOCAL_SET_SYNC.md.

## 2026-12-03 - Sign-in, personal names and shell fixes

- Removed the Google action from hosted sign-in, removed logo hover tilt and the duplicate topbar Quick add, centred rotating chevrons, made page-icon backgrounds transparent, and added context/activity marks to the home statistics.
- Added a display-name form in Settings and a home prompt. Names use existing validated, revisioned account workspace storage; email is no longer used as the greeting fallback. Hardened Ctrl+Shift+K with capture, physical-key matching and a route fallback; browser interception remains to be checked on the user's browser.

## 2026-12-02 - Hosted identity and private photo increment

- Added a Google PKCE sign-in start and callback to the hosted Python boundary while keeping invited email-link sign-in. The verifier stays in a short-lived HttpOnly cookie; the resulting Supabase identity must pass the existing verified-email allowlist before a session is issued.
- Added a private Supabase Storage bucket with owner-folder policies and allowed the `photo` journal kind in hosted PostgreSQL. Hosted photo uploads remain bounded JPEGs and store only metadata in the account's journal. Reads check the owner-scoped metadata row and use the user's JWT to retrieve the private object.
- Reused the Photos calendar and gallery with an explicitly labelled screen curtain and individual image downloads. Hosted JSON backups exclude photo metadata and bytes and say so in the UI. Avik authorized release of this increment; browser OAuth, photo round-trip and complete photo recovery still require review.

## 2026-12-02 - Calm Pages canvas and sidebar correction

- Fixed expanded sidebar groups so their height pushes later sections down. Matched Pages and Tools typography and made the Pages heading collapsible.
- Made writing the focus of custom Pages. Existing starter record/tool blocks remain in a closed Linked records section. Added persisted empty writing blocks, a hover add/format control, an empty writing slot, and page-specific right-click menus for blocks and sidebar pages. Blank app surfaces expose common actions on right click; links, inputs, selected text, and media retain native context menus. Page removal is available from the page's sidebar menu. Local and unpushed.

## 2026-12-02 - Pages document space and settings preview

- Separated custom Pages from fixed Tools in the sidebar, added a Pages directory, direct page creation and page removal, and changed the page breadcrumb to the account's Pages. Added a dedicated document canvas with inline writing, a slash shortcut for new blocks, checklists, quotes, page icon choices, per-page font choice, links, HTTPS image and audio blocks, and formatted entries that can copy recent saved sets or meals. The hosted content policy now permits HTTPS media. Existing live record blocks, nested groups, columns and arrangement controls remain.
- Added Ctrl+Shift+K and a sidebar Log a set button above Quick add. Expanded workspace font choices and added a live settings preview. All changes remain local and unpushed.

## 2026-12-02 - Collapsible sidebar groups

- Made the sidebar's existing categories independently collapsible with animated link panels, persistent browser preferences, accessible expanded state, and reduced-motion support. The active route opens its category; arranging navigation temporarily flattens the list for the existing move controls. Local and unpushed.

## 2026-12-02 - Desktop UX polish

- Removed Ember's tinted hero and stat surfaces and inner glow while preserving the textured canvas and the user's dark gold accent. Added separate readable gold text and focus colours, compact home layout, consistent stat spacing, calmer list borders and hover states.
- Grouped the original default sidebar order while preserving custom orders, renamed Make to Routines, and made Settings the entry point for arranging navigation. Moved load adjustment controls beside Load and exposed three recent exercise shortcuts before the rest of the exercise choices.
- Named set and food dialogs for assistive technology, restored focus after closing the set editor, remembered the selected food entry method, shortened redundant save messages, and retained the previous history day while the next day loads with an explicit retry on failure. All changes are local and unpushed.

## 2026-12-02 - Remove decorative card pixels and review polish

- Removed Ember's decorative pixel pseudo-elements from both stat and home cards at Avik's request. Preserved his current gold colour and other styling. Reviewed the frontend against usability heuristics and accessibility guidance; additional changes are recommendations, not implemented work.

## 2026-12-02 - Restrain the blackstone background

- After Avik rejected the large grey mosaic, reduced the texture opacity to 18% of the previous strength and halved its displayed pixel size. Restored solid navigation and top-bar surfaces so labels remain clear. Retained the brighter gold accents. Local screenshot review remains pending; nothing pushed.

## 2026-12-02 - Blackstone contrast follow-up

- Rebuilt the dark Ember tile with a larger irregular grey and charcoal mosaic and removed its repetitive gold specks. Exposed it on the main canvas, which was previously covered by the page background. Brightened the gold accent on stat labels, borders, current navigation, and small pixel markers. Cards remain opaque. Visual acceptance is pending; nothing pushed.

## 2026-12-02 - Pixel blackstone texture

- Added a small, repeatable blackstone SVG tile to Ember's dark canvas, sidebar, and top bar; content cards stay opaque. Small square brass marks on the home statistics and cards echo gilded pixels without introducing continuous effects. The local and hosted static handlers now serve the asset. Mouse trails remain an unimplemented idea. No deployment or push.

## 2026-12-02 - Ember blackstone refinement

- Shifted Ember from orange toward a restrained brass and charcoal palette, with warm stone surfaces in its light variant. The home hero gains a subtle gold wash, stat cards use a thin brass edge instead of circles, and the rail and logo carry small gold details.
- Aligned Overview's “Use again” controls beside each set and matched the History controls, with clearer focus labels. Saved-set behavior and data did not change. Local visual acceptance is pending; nothing pushed.

## 2026-12-02 - Quicker logging and a lighter shell

- Removed the legacy workspace Sections editor and section links while retaining stored workspace data for custom pages and backup compatibility. Settings now saves appearance directly. Removed the planned-feature navigation and voice promotion; voice entry remains a later task.
- Personalized the home greeting and sign-out farewell with the account's first name, added rotating sign-in copy and a larger clickable brand, and compacted the set dialog. Set entry focuses reps when an exercise is already selected.
- Nutrition history now defaults to three recent days, supports meal/date search, and reveals earlier days on demand. Removed redundant day tiles and their decorative circles. Manual and saved-food forms now offer Now and ±5/10/15 minute time choices with matching local dates.
- JavaScript syntax, set-save and data-cache checks passed. Sign-in was visually checked locally. Other authenticated screens and phone behavior still need local review. No push or deployment.

## 2026-12-02 - Focused home and visual moods

- Removed Overview's panel composition and relocated section/page management to Settings. Kept saved page layouts and records intact. Custom page edit controls appear only while customizing. Tightened the Add food dialog into a compact method selector and form.
- Added Classic, Ember, Electric and Fierce appearance moods, including an optional graphic home wallpaper in Fierce; neutral content surfaces remain. Added subtle desktop hover feedback, a local-time home greeting, a rotating home quote, and a set-logging streak derived from saved activity dates (today or yesterday continues it). A short farewell appears after successful sign-out; browser tab close cannot reliably display or delay a message.
- Verified JS syntax, 13 Python checks and the backend's demo activity dates. Visually checked the home, Settings and food dialog before the final consolidation. The running local Python server needs a restart to serve the new streak response. No deployment or push.

## 2026-12-02 - Desktop record hierarchy and protein goal

- Replaced the green desktop backgrounds with charcoal and white surfaces; purple remains a small focus accent. The exercise library now starts with the twelve most logged exercises and offers an all-exercises control. Exercise selectors rank logged count first, then recency. Meal history groups entries by day and initially shows fourteen days; secondary progress plots and set tables are collapsible.
- Added an optional daily protein goal in the Nutrition journal, stored with the revisioned workspace layout. The day panel shows logged protein and a goal meter, distinguishes missing nutrient data from zero, and suggests an athlete reference from the latest logged body weight with an NIH source link. The goal is user-selected and validated on save. Syntax, workspace and save checks passed. No photos or deployment changes.
- Browser review found a startup race between account cache activation and the workspace read. Feature reads now await account initialization; the demo goal saved, survived reload and was cleared afterward. The revised desktop screens were visually checked in the local demo. Phone review remains pending.

## 2026-12-02 - Desktop visual pass

- Added desktop-only CSS for a clearer reading and logging hierarchy: warmer dark/light palette, accented primary actions, stronger Overview statistics, more distinct prompt and feature cards, readable lists, focus rings and short hover feedback. Reduced-motion preference removes the new movement. No application behavior, data flow, phone styling or photos changed; local visual review pending.

## 2026-12-02 - Journal component and route follow-up

- Made the Journal day selector an independently movable panel in the existing saved screen layout. Kept its input and handlers intact. Initial dynamic insertion now invokes the router once; later Journal route changes rely on the main router. Linked record views share one activation listener so repeatedly rebuilding custom pages does not accumulate window listeners. Added a short saved-set arrival animation with a reduced-motion override. Existing local save, cache, workspace and draft tests passed; real-phone timing and visual acceptance remain pending. Photos unchanged; nothing pushed.

## 2026-11-21 - First local phone/PWA increment

- Targeted Chrome on Avik's OnePlus 11R after approval of the PWA direction. Added `phone.ps1` with fictional demo records, optional private-LAN binding and exact Host/Origin validation; remote account setup is refused. Default localhost behavior remains.
- Fixed five phone tabs occupying four columns; Log opens Quick add, More includes sign-out, and phone styling adds larger inputs/controls, viewport-aware dialogs, safe-area spacing, bounded content and single-column presentation. Added per-block Move to... and prevented touch/pen rectangle selection on the legacy tree. Physical-device acceptance remains pending.
- Added manifest/icons, installation guidance and a service worker caching only a public reconnect notice and icons. No private pages/API/photo caching, automatic sync or closed-app reminder capability is implied.
- Added account-scoped IndexedDB drafts for core record forms and atomic SQLite request IDs for set retries, including concurrent/lost-response cases. Sign-out offers draft discard confirmation; set fields lock during submission. Other record types still require checking History before retrying an uncertain save.
- Verified 37 Python storage/handler checks, four JS behavior suites and syntax checks. Six existing HTTP tests remain blocked by WinError 10013; browser localhost timed out. No real-phone/install/hosted verification claimed. Selected free-tier Supabase; sign-in/provisioning and the full hosting migration remain outstanding. Vercel preview unchanged.

## 2026-11-21 - Phone experience execution plan

- Prioritized phone usability before further feature expansion at Avik's request. Added `markdowns/PHONE_EXPERIENCE_PLAN.md` with repository findings, mobile navigation/input/customization stages, local phone-access constraints, proposed hosted Python/auth/database work, installation, recoverable drafts, duplicate-save protection and measurable device checks. Distinguishes static Vercel preview from the functioning local app and accepted priority from proposed technical choices. Documentation only; no application changes, deployment or real-phone verification.

## 2026-11-21 - Hand-coded UX learning direction

- Recorded Avik's preference to implement chosen UX improvements himself and use AI to explain the current data flow and review his diffs. Added a current-app exercise and map of the distinct panel, page-block, legacy-section and navigation movement systems to `markdowns/LEARNING_PLAN.md`. Kept the sample Move to top task explicitly unimplemented; corrected the checklist's stale two-column-page item. Documentation only; no new interaction or browser verification is claimed.

## 2026-11-20 - Course-timeframe frontend direction

- Avik prefers polishing the existing JavaScript frontend for his course project over a whole-site React migration now. Focus subsequent work on the current app's usable workflows, responsive customization, reliable saves and hands-on browser/phone review. React is still a possible later experiment for an isolated screen. This is a direction decision; no application code was changed in this entry.

## 2026-11-20 - Drag-to-arrange Overview and panels

- Added Overview to the saved composable layouts: its two statistics, recent activity, Quick start, workspace section links and custom-page links can be reordered, collapsed, hidden/restored, displayed in one or two columns and set to half/full width in a two-column layout. Linked record panels can be added to Overview. Existing live nodes and handlers remain in place; the layout uses the same revision-checked SQLite save, undo and export as other tool pages.
- Panel grips now preview a before/after insertion line while dragging across a panel, with pointer dragging on touch/pen and move buttons for keyboard access. Custom page blocks preview before/inside/after positions, and can be dropped after another block or inside the middle of a section. Automated syntax and storage checks were run; real-browser and real-phone interaction review is still pending.

## 2026-11-20 - Fictional month-long test database

- Added a reproducible, isolated demo generator and `demo.ps1` launcher that sets `$testDb` to the ignored SQLite sample. Created 30 days of fictional workouts, meals, measurements and journal entries to review populated screens without using personal records. The generator refuses to replace an existing database. SQLite integrity, demo sign-in, session links and backup validation were checked; no browser walkthrough was claimed.

## 2026-11-20 - Steps 2–4 integration follow-up

- Added drag targets for nested custom-page blocks, with Shift to nest inside a section and existing cycle checks for invalid moves. Reduced unnecessary workspace revisions when Quick add opens an already visible panel; duplicating an input form no longer creates an empty layout save. Shared Journal views now exclude undone water entries; additional set views allow a saved exercise filter. Automated storage and JavaScript checks cover the updated behaviors; real-browser acceptance is still pending.

## 2026-11-20 - Feedback execution steps 2–4

- Added transactional revision checks, schema v2, serialized layout saves, conflict feedback, same-tab recovery/download, deliberate reapply and session undo. Older clients cannot bypass revision checks after migration. Sidebar order/density now export with the workspace; restores invalidate stale revisions.
- Made existing tool panels reorderable, collapsible and removable/restorable, with desktop drag, touch/keyboard movement and one/two columns. Added once-only starter pages, shared paginated record views, page/block removal and block duplication without deleting fitness data. Customization controls stay out of the normal reading layout.
- Moved set metadata/shortcuts into disclosure controls while keeping units visible; added a food dialog with Search/My foods/Manual modes, expandable nutrient details, journal section shortcuts, remembered history dates and dated repeat/add actions, and exercise-catalogue filtering.
- Preserved original live form nodes/handlers and entry routes. Updated the manual and checklist. Validation: 29 Python storage/request-handler tests, all JS syntax checks and three JS behavior suites pass. Six network HTTP tests are blocked by Windows socket permissions (WinError 10013); no browser/phone visual or timing claims are made.

## 2026-11-19 - Hosted identity and ownership plan

- Added `markdowns/HOSTING_AND_IDENTITY_PLAN.md` after Avik raised Google sign-in. Records the current single-account schema gap, proposed managed authentication, per-user access controls, session lifecycle, private-photo step-up, local-data migration and two-account isolation tests. No auth provider was provisioned or application code changed.

## 2026-11-19 - Feedback implementation, first increment

- Implemented a screenshot-informed dark shell with a lighter floating sidebar, compact top location trail, subdued cards/forms/Quick add, and quieter login copy. Added sidebar up/down order controls and Settings for theme, type and density. The navigation order and density use browser storage; theme and type retain the existing workspace save. Added local app-open reminders for time/day/message, quiet hours, pause/remove and supported preset/custom vibration, plus a compact Journal with one expanded editor at a time.
- Expanded shared exercise suggestions from 24 to 75 and removed the misleading Detailed nutrition horizon entry. Registered the new shell JavaScript with the Python static server. These changes do not complete the planned whole-site block/view migration, durable closed-app reminders, or body mesh. Visual and real-phone review remain pending; storage tests and JS checks passed, while six HTTP tests still hit WinError 10013 in this environment.

## 2026-11-19 - Screenshot reference added to frontend plan

- Analyzed Avik's supplied Notion screenshot in `markdowns/FRONTEND_FEEDBACK_EXECUTION_PLAN.md` and refined the trial dark surfaces, type hierarchy, compact top bar, optional cover and columns. Distinguished the screenshot's edge-aligned/sans navigation from his separate floating/serif preferences. Documentation only; no frontend changes were implemented or visually verified.

## 2026-11-19 - Hands-on feedback execution plan

- Recorded Avik's visual and whole-site customization feedback, Settings, navigation, exercise expansion, illustrative body model and configurable non-ML reminders in `markdowns/FRONTEND_FEEDBACK_EXECUTION_PLAN.md`. Clarified existing nutrition scope and queued removal of its misleading horizon label. Updated current direction in AGENTS.md; no application code changed or new features claimed as implemented.

## 2026-11-19 - Manual browser walkthrough

- Added `markdowns/MANUAL_TEST_GUIDE.md` with a disposable-database setup, screen map, exact page-canvas and existing fitness flow checks, expected persistence/recovery behavior, and a clear list of planned capabilities that are not yet testable. This is a manual for reviewing the current prototype, not evidence that browser, microphone, phone or backup checks have been performed.

## 2026-11-19 - Completion checklist

- Added `missing.md` as a living checklist for the remaining product work, verification, three feedback/implementation rounds, real-phone trial, recovery and release. Already implemented prototype capabilities are checked separately from unverified behavior; optional future ideas do not block the first dependable release.

## 2026-11-19 - First customizable page canvas

- **Implemented:** Custom pages and subpages with stable `#page/<id>` routes, breadcrumbs, Home/sidebar navigation and a mobile page picker. Pages contain ordered nested sections, notes, headings, dividers, links to existing tools, quick actions and a live recent-set block. Blocks can be checkbox/rectangle selected and moved within or between pages through a destination dialog or up/down controls.
- **Data/recovery:** The existing workspace JSON and backup now carry pages and blocks; the Python validator rejects missing parents, cycles, invalid types, cross-page child relationships and duplicate IDs. Older section links are used to seed pages without removing the original shortcuts.
- **Scope:** This increment does not yet implement versioned conflict detection, general linked record views, canvas drag/drop, text formatting, undo, or broader voice intents. Visual and real-phone interactions are still pending direct validation.

## 2026-11-19 - Frontend audit and master plan

- Added `markdowns/frontend_master_document.md` at Avik's request: current-source inventory, requirement/gap mapping, official Notion research, proposed nested pages and content blocks, JavaScript function contracts, persistence/migration dependencies, and staged implementation and acceptance checks. Proposals are distinguished from implemented and accepted behavior; application code was not changed.
- Audit verification: the voice parser and simulated set-save checks passed. Of 29 Python tests, 23 passed and six HTTP tests were blocked by local request socket permissions (`WinError 10013`). Browser app access timed out; visual, microphone, live food lookup and real-phone behavior were not verified in this audit.

## 2026-11-18 - Integration corrections after review

- Exercise catalogue now comes from the shared API and populates routine creation, entry suggestions, favourites and the exercise library. Built-ins carry zero recorded sets until logged.
- Set popup and normal logger share the same save completion event. Removed timer-based value restoration and function replacement. All submit buttons lock during writes, failed saves keep drafts, repeat entry retains values, and recent/history/quick-add paths open the editor. Last-entered values use insertion order and stale lookups cannot overwrite a replaced draft.
- Personal foods preserve nutrient data and portion logging scales it into meal snapshots. Database-selected portions can be saved to the personal library. Nutrient details appear in meal history and the daily journal, totals refresh after journal saves, and successful meal entry resets source/quantity state.
- Appearance loads before first paint on both login and app pages. Existing calendars, auth, graphs and controls use the selected theme. Nutrition navigation now opens the implemented screen. Restore reloads the workspace/preferences, and validation rejects unsupported layout values and malformed parent/step settings.
- Verification passed with 29 Python tests including HTTP integration, JavaScript syntax, voice parsing and save-handler regression scenarios. The in-app browser could not reach the local test server, so visual and microphone checks remain pending. Food lookup still requires USDA_API_KEY.


## 2026-11-18 - Workspace, exercise editor and nutrition implementation

- **Implemented:** Dark default styling, light mode, serif/sans/mono preferences, user-created nested section links, emoji and colour editing, collapse, sidebar links and breadcrumbs. Drag before another section to reorder, Shift-drag to nest, or select with checkboxes/rectangle and use Move selected. Layout changes persist through the Python workspace endpoint in SQLite.
- **Implemented:** Dedicated set editor reuses the original form and save endpoint. Exercise suggestions include 24 common gym movements. Last-entered sets are fetched per unit and load convention. Four load buttons use a configurable step, default 2.5, remembered per exercise/unit and included in workspace backups. Save set closes with a confirmation; Save & add another retains reviewed values. Voice drafts remain editable inside the same editor and preserve the workout association.
- **Implemented:** Calorie entries accept optional protein, carbohydrate, fat, fiber, sugar, saturated fat, sodium, calcium, iron, potassium and vitamins C/D. Values and source are stored with the entry. Daily totals show nutrient coverage and preserve unknown values for old calorie-only records. FoodData Central search and gram scaling require USDA_API_KEY on the server. Live lookup and coverage have not been verified here.
- **Recovery:** Backup v5 adds workspace/preferences and nutrient snapshots. Restore accepts v1-v5. New regression checks cover round trips, unknown values, invalid nutrients and invalid nesting.
- **Verification:** 23 storage/validation Python tests, JavaScript syntax checks and the voice parser checks pass. Five existing HTTP checks are blocked by WinError 10013 on localhost sockets. Browser interactions, microphone input and real-phone checks remain unverified.

## 2026-11-18 - Local workspace and logging direction

- Avik specified dark workspace styling, selectable and movable nested sections, emojis, a common exercise catalogue, a set-entry popup with adjustable load steps, and detailed nutrition. Planning precedes implementation.

This file records semi-important and larger product changes, architecture choices, and decisions. Each entry describes what changed and why when that reason is known. It is a concise project record; Git history remains the place to inspect detailed code changes.

## 2026-11-17 - Remaining localhost website direction

- **Decision:** Avik's immediate two-day website window is for a black-and-white, Notion-like UI/UX overhaul focused on fast entry through pop-ups, dropdowns and other interactions; completing voice entry; and connecting a food database. Phone operation and final polish follow this implementation window. Hosting the full app remains a later task.
- **Process:** Ship reviewable interface increments, enumerate every visible change (even small ones), let Avik test, and incorporate his specific feedback. Exact interaction details, full voice scope and food data source remain open.
- **Implemented first increment:** Converted the local interface's color styling to monochrome, simplified the workspace shell, and added a searchable Quick add dialog. It opens existing entry screens and focuses their input fields; it does not save inside the dialog. The existing voice draft and personal food library are unchanged in capability.
- **Verification:** JavaScript syntax and voice parser checks passed; 21 non-HTTP Python tests passed. Five HTTP tests could not bind their localhost sockets in this execution environment (WinError 10013). Avik's browser feedback on the new interactions is pending.

## 2026-11-17 - Static deployment preview

- **Decision:** Avik wants a page to open on Vercel now and the complete app hosted eventually.
- **Implemented:** A public, read-only preview page and Vercel static output configuration. It describes the local prototype but does not offer login, logging, or record storage.
- **Future work:** Hosting the working Python app requires a request-based server entry point, an appropriate origin policy, and persistent storage for accounts and records. The local SQLite file cannot serve as durable Vercel storage.

## 2026-11-10 — Daily records and routine logging prototype

- **Implemented:** Saved workout days can start dated sessions. Their exercises open the existing set logger, and saved sets stay linked to the session. Finishing a session leaves its history readable. Avik asked for this without changing the set-entry controls.
- **Implemented:** A daily journal records water (with undo), sleep intervals and optional quality, daily step totals, and bloating, mood and energy check-ins. The day view puts these alongside dated sets, body records and meals. Water reminders are optional while the page remains open; they are not scheduled system notifications.
- **Implemented:** Optional meal times and a personal food library with named portions and user-entered calorie values. Logging a portion stores the calculated calorie total and description. This is not a licensed India food database or nutrient analysis.
- **Implemented:** Progress photos have user-defined categories and a calendar. The browser converts uploads to JPEG using canvas; the server checks the account password for a five-minute session unlock. It also requires a recent unlock before exporting a backup that contains photos. Photos are stored in local SQLite and exported as unencrypted JSON, so the login is an access gate, not storage encryption. The prototype library is limited to 20 MB. Fingerprint/WebAuthn access remains future work.
- **Implemented:** The progress view compares recorded loads and reps within one unit and load convention, and body trends use a labelled line and values. A typed command or browser speech recognition can prepare an editable set draft for review. Speech availability varies by browser and its provider may receive audio.
- **Planned:** `markdowns/ML_PLAN.md` outlines research, data quality, simple baselines, time-ordered evaluation and prospective checks for bloating, mood/energy, strength, weight, maintenance intake, hypertrophy and voice. No ML model was trained or released. Avik excluded faster set-entry controls and muscle highlighting from this increment.
- **Recovery:** Backup format v4 includes all new daily records, food definitions, workout sessions and photos. v1–v3 backups still restore. Restore still requires an empty records database; account credentials are omitted.
- **Verification:** Python storage and HTTP tests, JavaScript syntax and voice parser tests, and browser checks of daily persistence, routine-linked sets, food portions, photo lock/upload, and a browser-downloaded backup restored into a fresh test database. Desktop browser in a phone-sized viewport was checked; no real-phone test has been completed.

## 2026-11-09 — Current project snapshot

### Features in the local prototype

- Local account setup and sign-in, with an optional “Remember me” session lasting up to 30 days. The database stores a password hash; backups do not include account credentials.
- Overview and strength logging for sets, including activity date, exercise, reps, load, explicit kg/lb units, and total or per-hand load meaning. Recent exercises and favorites support repeat entry.
- Calendar history with daily details for strength sets, body entries, and calorie entries. The earlier filtered set history remains available.
- Body logs for weight, optional user-entered body-fat percentage, and waist, chest, hips, arm, and thigh measurements. Units are explicit. Trends show recorded values; BMI is calculated from weight and profile height. The optional Mifflin–St Jeor result is presented as a resting-energy estimate (BMR proxy), not a calorie prescription.
- Basic manual calorie logging with daily totals. The tracker does not infer unlogged food or calculate a nutrition target.
- A “Make” area to create custom exercises, workouts, named days (for example, “Chest Day 1”), and exercises within those days. A planned exercise can open the set logger.
- JSON backup and previewed restore, including sets, favorites, body and calorie entries, profile details, and workout templates. Restore is guarded against overwriting an existing records database. Older v1 and v2 set backups remain supported.
- Planned features that are not implemented continue to say “This feature is coming soon!”

### Decisions and reasons

- **Web app first; localhost for now.** Avik explicitly chose a browser app and asked to start locally. Hosting and a native app are not needed for this prototype.
- **Python backend, browser frontend, SQLite data.** Python remains an explicit backend requirement. SQLite and Python’s standard library keep the learning prototype small and avoid a separate database service; they do not settle the production stack.
- **Phone-friendly, low-friction logging and readable history.** These are the product’s core quality goals. Desktop responsive checks are useful, but a real-phone test remains outstanding.
- **Preserve units, activity dates, and unknown values.** Load meaning and body measurement units stay explicit; the date is the one the user experienced; blank/unknown remains distinct from zero. This supports understandable and trustworthy history.
- **Do not estimate body-fat percentage from BMI.** Body fat is user-entered because BMI is not a direct body-fat measurement. BMI is shown as a screening calculation, and the resting-energy formula is an estimate rather than a prescription.
- **Keep backup and recovery deliberate.** Personal records are local, credentials are excluded from export, restore previews its effect, and restore refuses to replace existing records. Privacy and dependable recovery are project priorities.
- **Treat workout/day definitions as reusable templates.** The current Make feature creates the routine structure and offers exercise shortcuts; recording a complete workout session from a template is future work.
- **Keep framework and broader scope open.** No frontend framework, hosting provider, offline storage model, or final first-release scope has been selected. Larger areas such as cardio, detailed nutrition, reminders, voice entry, and wearables remain future work.

### Verification and limits

- The current testing routine is in `markdowns/TESTING_ROUTINE.md`.
- Browser smoke checks covered body logging and estimates, routine creation, calorie logging, and calendar day details in a phone-sized viewport. A real-device test has not been completed.
- The app’s Python tests and JavaScript syntax checks passed during the feature work on 2026-11-05. This entry records that check at that time, not a claim about later code changes.
# 22 November 2026 — hosted phone preparation (not deployed)

Created a Mumbai free-tier Supabase project and applied owner-scoped PostgreSQL schema with forced RLS across 13 private tables. Prepared Python hosted transport and PostgreSQL adapter, private email-link sign-in limited to the approved email, and hosted UI copy; hosted photo routes and photo backups are denied until a secure unlock/storage flow exists. The active Vercel deployment remains the static preview because automated review rejected sending the new database login to Vercel. Ten hosted boundary tests and privileged rollback-only SQL checks pass; restricted-role, actual hosting and real phone acceptance are pending. The local SQLite app and its uncommitted work remain in place. See `markdowns/HOSTED_HANDOFF.md` for exact gates.

# 23 November 2026 - hosted database certificate setup

After Avik's restricted-role test reached the Supabase pooler but failed TLS certificate verification, changed the PostgreSQL adapter to require the project CA certificate at `backend/supabase-ca.crt` while retaining `verify-full`, and included that file in the candidate Vercel function bundle. Copied the dashboard-downloaded public Supabase Root 2021 CA certificate into the working tree and parsed it locally. Restricted-role and hosted deployment checks remain pending.

On the laptop, two restricted-role integration tests passed; a forged-owner insert in the third returned a generic operational error, likely because RLS permission denials were not mapped to SQLite integrity errors. Map only PostgreSQL `InsufficientPrivilege` to SQLite integrity error and check that neither account received the forged favorite. All three live tests need rerunning.

Avik reran the three restricted-role integration tests with the updated adapter; all passed. Hosted Vercel and phone acceptance remain pending.

The `hosted-pwa` Git branch built as a READY Vercel preview. Its routes and sign-in have not been exercised because preview environment variables are still absent; the production domain remains the static preview.

23 November: With Avik's explicit approval, configured the five hosted settings in Vercel Production and deployed the tested `hosted-pwa` commit to the production domain. Added a project route for `/` because the legacy static preview file took precedence over the Python rewrite. The root, auth status and PWA assets respond; live email login, saved records and installation are awaiting phone checks.

# 2 December 2026 — PWA experience planning

- Recorded Avik's phone feedback and desired persistent component architecture in AGENTS.md. Priorities are responsiveness, typography/visual hierarchy, purposeful motion, less intrusive editing controls and a proposed hosted photo workflow. Planning only; no application code changed and no performance improvement claimed.

# 2 December 2026 — Local interaction and response pass (uncommitted)

- Added an account-scoped in-memory data store that deduplicates reads, rejects late responses after invalidation or identity change, and keeps known content while active screens refresh. Journal markup loads on first use; unrelated navigation no longer fetches the entire journal. Custom page DOM survives navigation, and a typed change event refreshes related linked views without the old broad set-save fan-out. Existing saved workspace layouts and server revision conflicts remain in use. The full journal fetch on first use remains a candidate for a bounded backend query.
- Set submission now places an immediate pending row in the retained editor and reconciles it only on server confirmation. Uncertain replies keep an explicit retry/review action and the existing stable idempotency key; repeated taps share one in-flight write. Edits made while a write is pending remain a device draft. Water and other Journal writes give immediate button feedback and update known Journal rows only after server confirmation.
- Normal screens hide editing controls and the persistent recovery menu; Customize exposes movement and columns, while conflicts surface recovery. Home has a direct set action and today's logged set count, with Continue workout when a recent active session is found. The Training linked view distinguishes absent workout sessions from saved sets. Body/control text stays sans; the Mono preference now targets numbers. Added brief route, button, panel and pending-state motion with reduced-motion support.
- Added opt-in client timing rows (sessionStorage key `fitnessosMetrics`) and `Server-Timing` processing duration on local and hosted handlers. No personal payloads are logged. JavaScript behavior suites and non-network Python checks pass; real browser/OnePlus timings and socket-based HTTP checks are still pending in this environment (WinError 10013). No photo, credential, commit, push or deployment change was made.

