# FitnessOS codebase map

Source review: 2 December 2026. This is a learning guide to the checked-out code, not a replacement for AGENTS.md or a live deployment verification. No application behavior was changed. The review maps runtime files, routes, storage, CSS and test responsibilities; it is not an exhaustive correctness/security audit. Tests were inspected, not executed for this documentation task.

## 1. The architecture

FitnessOS is a plain HTML/CSS/JavaScript browser app backed by Python. JavaScript directly creates, updates and moves DOM nodes (the browser's objects representing HTML elements). There is no React component tree or frontend compilation step.

```mermaid
flowchart TD
    Browser[Browser] --> Entry{Server entry}
    Entry -->|Local| Local[backend/app.py: Handler]
    Entry -->|Hosted| Hosted[api/index.py: HostedHandler]
    Hosted --> Shared[Shared Python routes and domain functions]
    Local --> Shared
    Shared -->|Local database path| SQLite[SQLite]
    Shared -->|PostgresDatabase object| Adapter[backend/postgres.py]
    Adapter --> Postgres[Supabase PostgreSQL]
    Local --> Assets[frontend HTML, CSS and JavaScript]
    Hosted --> Assets
    Assets --> Browser
```

HostedHandler inherits Handler. It changes authentication, database selection, response headers and certain capabilities, then reuses the common routes. The browser calls same-origin `/api/...` endpoints; it does not query PostgreSQL directly. The active `vercel.json` rewrites requests to `/api/index`. `public/index.html` is a separate legacy static preview, not the working app's template.

## 2. How a screen appears

```mermaid
flowchart TD
    HTML[index.html parsed] --> DOM[Initial screens and empty containers]
    HTML --> JS[Deferred scripts execute in document order]
    JS --> Route[showRoute reads the URL hash]
    Route --> Visible[Matching data-view becomes visible]
    JS --> Fetch[Feature loaders request JSON]
    Fetch --> Render[JavaScript fills DOM elements]
    JS --> Journal[journal.js fetches journal.html]
    Journal --> Extra[Additional screens and journal-ready event]
    JS --> Workspace[Load workspace state and emit workspace-ready]
    Workspace --> Layout[Build custom pages and arrange existing panels]
    Extra --> Layout
    Layout --> Render
    DOM --> Paint[Browser computes layout and paints]
    Visible --> Paint
    Render --> Paint
    CSS[style.css then mobile.css] --> Paint
```

Three separate operations are often called “rendering”:

1. **Choose a screen:** `app.js → showRoute()` reads `#home`, `#history`, `#page/<id>`, etc. It sets `hidden` on `[data-view]` elements and updates active navigation. Changing a hash normally does not load a new HTML document.
2. **Fill a screen:** a loader fetches JSON, then uses `textContent`, `createElement`, `append` and `replaceChildren` to show it. For example, `loadOverview()` fills `#total-sets`, `#active-days` and `#overview-list` from `/api/overview`.
3. **Paint the result:** the browser combines DOM structure with CSS, computes sizes/positions and draws pixels. Python returns HTML/assets or data; it does not draw the interface.

`appearance.js` runs immediately in the head, before the stylesheets, to restore the last theme/font/density. The remaining scripts are classic deferred scripts, not ES modules. Their order matters: later files use functions and bindings defined by earlier files. Async network work can finish in a different order, so readiness events coordinate dynamic screens and workspace features.

## 3. A real example: saving a strength set

```mermaid
flowchart TD
    User[Submit set-form] --> Draft[app.js reads fields; draft_store prepares request ID]
    Draft --> POST[POST /api/sets with JSON and Idempotency-Key]
    POST --> Validate[Python authenticates and validates]
    Validate --> Result{Write succeeds?}
    Result -->|No or reply uncertain| Keep[Keep draft and show error or uncertainty]
    Result -->|Yes| Saved[Return saved record as JSON]
    Saved --> Feedback[Show saved state; clear saved device draft]
    Feedback --> Events[Emit records-changed and set-saved]
    Events --> Refresh[Refresh history, overview, exercises and linked views]
```

- `workspace.js` creates the set dialog and **moves the existing entry card into it**. It supplies last-set lookup and the four load adjustments.
- `entry_experience.js` adds compact entry controls and repeat-entry conveniences.
- `app.js` owns the actual form submission; `voice.js` prepares values for this same form.
- `backend/app.py → save_set()` validates and stores the record. Reusing a request ID with the same payload returns the existing result, preventing a repeated retry from creating another set.
- Only a successful response produces the normal saved feedback. A visible draft is not evidence of a database write.
- On success, `app.js` explicitly reloads its main lists; other modules also listen to events. There is no automatic framework-wide reactive render.

## 4. What belongs to what: features

Frontend filenames below are under `frontend/`; Python filenames are under `backend/`.

| User feature | Browser owner | Main API / server owner | Persistent data |
|---|---|---|---|
| Overview | `app.js`, `screen_layouts.js` | `/api/overview`; `app.py` | Summaries of `sets`; layout in `workspace` |
| Set entry, recent exercises, favorites | `app.js`, `workspace.js`, `entry_experience.js` | `/api/sets`, `/api/recent-exercises`, `/api/exercises`, `/api/favorites`; `app.py` | `sets`, `favorites`, `set_requests` |
| Voice set draft | `voice.js` | Uses ordinary set save after review | Draft first; `sets` only after save |
| Calendar and selected-day history | `features.js`, with journal additions in `journal.js` | `/api/calendar`, `/api/day`; `features.py` | Reads recorded activity by date |
| Body measurements, profile and trends | `features.js`; line-chart enhancement in `journal.js` | `/api/body`, `/api/body/stats`, `/api/profile`; `features.py` | `body_entries`, `profile` |
| Calories and nutrient totals | `features.js`, `nutrition.js` | `/api/calories`; `features.py` | `calorie_entries`, including nutrient snapshot |
| Food search | `nutrition.js`, `entry_experience.js` | `/api/food-search`; `food_lookup.py` | External USDA search; selected values become a draft |
| Personal food library and portions | `journal.js`, `nutrition.js` | `/api/journal` and `/api/calories` | `journal` with kind `food`; logged meals in `calorie_entries` |
| Reusable routines | `features.js` | `/api/make` and creation routes; `features.py` | `custom_exercises`, `workouts`, `plan_days`, `day_exercises` |
| Actual workout sessions | `journal.js` | `/api/workouts/start`, `/api/workouts/finish`, `/api/workout-sets`; `journal.py` and `app.py` | `journal` with kind `workout`, linked `sets` |
| Water, sleep, steps, check-ins | `journal.html`, `journal.js` | `/api/journal`, `/api/water/undo`; `journal.py` | `journal`, distinguished by `kind` |
| Private photos | `journal.js` | `/api/photos...`; `app.py`, `journal.py` | Local journal photo records; hosted photos disabled |
| Progress | `app.js`, `journal.js` | Set/body record APIs | Derived from logged records, not an ML model |
| Custom pages and nested blocks | `workspace_pages.js` | `/api/workspace/state`; `features.py` | Pages/blocks inside workspace JSON |
| Rearrange built-in screens | `screen_layouts.js` | Same workspace API | `screen_layouts` inside workspace JSON |
| Shared record blocks | `record_views.js` | `/api/record-view`; `app.py` | Queries existing records; block stores configuration |
| Sidebar, breadcrumbs, settings | `shell.js`, `workspace.js`, `appearance.js` | Workspace API | Workspace preferences plus browser appearance cache |
| Reminders | `shell.js`; water reminder in `journal.js` | Browser timers | General reminders in localStorage; no closed-app delivery |
| Backup / restore | `app.js`; photo unlock in `journal.js` | `/api/export`, `/api/restore/preview`, `/api/restore`; all three core Python modules | Downloaded JSON; validated restore into empty record storage |
| Phone install / offline notice | `mobile.js`, `pwa.js`, `sw.js`, manifest | Static assets | Public offline notice and icons only in service-worker cache |

Cardio/sports and wearables are placeholder destinations. The code does not implement ML insights, full offline synchronization or hosted photo storage.

## 5. The three workspace concepts

| Concept | Structure | Code | Meaning |
|---|---|---|---|
| Section shortcuts | `state.sections`: ID, parent, title, emoji, route, etc. | `workspace.js` | Older nested navigation links pointing at tools |
| Custom pages | `state.pages` plus `state.blocks`; block has page ID and optional parent block ID | `workspace_pages.js` | User-authored content trees; only section blocks can contain child blocks |
| Built-in screen panels | `state.screen_layouts[route]`: columns and ordered panels | `screen_layouts.js` | Rearrange/hide/collapse existing tool content without replacing the live forms |

Custom blocks include text, headings, dividers, sections, tool/action links and linked records. A page can have subpages; a section block can contain other blocks. These are different parent relationships.

A linked set block is a **view onto records**, not a copy of the sets. Removing the block does not delete the underlying sets. `record_views.js` handles sets, meals, body, journal and workout views, with eight records per page and a next cursor.

For built-in panels, `screen_layouts.js` registers existing DOM nodes, wraps them in controls, and changes their order with `append`. Appending an existing node moves it rather than duplicating it; its event handlers remain attached.

Layout edits update state and render immediately. `workspace_store.js` queues saves with the current revision. The server rejects stale revisions with HTTP 409. The current tab keeps its draft and offers recovery, download, retry, undo and explicit reapply controls. This optimistic layout display differs from the confirmed-save feedback used for fitness records.

## 6. Data ownership and relationships

```mermaid
flowchart TD
    Template[Workout template] --> Day[Planned day]
    Day --> Exercise[Ordered exercise names]
    Day -->|Start: snapshot| Session[Workout session in journal]
    Session -->|session_id| Sets[Logged strength sets]
    Food[Saved food in journal] -->|Scale portions and snapshot| Meal[Calorie entry with nutrients]
    Page[Custom page] --> Block[Block configuration]
    Block -->|Query, not duplicate| Sets
    Block -->|Query, not duplicate| Meal
```

| Storage location | Contents | Persistence meaning |
|---|---|---|
| Local SQLite under `databases/` | Local account/sessions and fitness/workspace records | Local server database |
| Hosted PostgreSQL | 13 owner-scoped application tables | Hosted account database; Supabase handles identity separately |
| In-memory JavaScript | Loaded lists, selected exercise, active edits, DOM | Lost on reload unless separately saved |
| IndexedDB via `draft_store.js` | Account-scoped supported form drafts and set retry information | Device draft recovery, not a server save or sync queue |
| sessionStorage | Workspace layout draft | Recovery associated with the tab session |
| localStorage | Appearance cache, reminders and auxiliary preferences | Browser-local; not everything here is in database backups |
| Service-worker Cache Storage | Offline notice and icons | Does not cache authenticated app HTML, API responses or private records |

The hosted tables are `sets`, `favorites`, `set_requests`, `profile`, `body_entries`, `calorie_entries`, `custom_exercises`, `workouts`, `plan_days`, `day_exercises`, `journal`, `workspace`, `workspace_meta`. Hosted tables include an owner ID and row-level security. Local SQLite additionally owns account/session authentication; hosted authentication instead establishes the verified user before constructing a `PostgresDatabase`.

## 7. CSS: where the appearance comes from

`style.css` contains successive design iterations. The first matching rule is often not the final one. Later rules win when cascade priority and specificity allow; a later file does not automatically beat every more-specific selector.

| CSS area | Where to look | Responsibility |
|---|---|---|
| Original structural rules | Early `style.css` | Forms, cards, grids, navigation, calendar and charts |
| Monochrome iteration | Comment `Monochrome workspace foundation` | Earlier visual overrides |
| Theme variables and custom workspace | Comment `Workspace palette and typography` | Variable-based colors, font choices, set dialog, section/block styling |
| Current shell palette | Comment `Feedback round: quieter document canvas` | Final theme token definitions, floating sidebar, smaller topbar, typography, density |
| Customizable panels | Comment `Composable screens share one reading order` | Grid columns, panel widths, controls, drag indicators, save recovery bar |
| Phone overrides | `mobile.css`, loaded after `style.css` | Touch sizes, safe areas, bottom-sheet dialogs, keyboard handling, single-column layouts |

Current theme tokens:

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--canvas` | `#191919` | `#faf9f7` | Main background |
| `--surface` | `#242424` | `#ffffff` | Cards and dialogs |
| `--rail` | `#202020` | `#eeece8` | Sidebar / mobile rail |
| `--top` | `#1b1b1b` | `#faf9f7` | Topbar |
| `--ink` | `#edece9` | `#302e2b` | Main text |
| `--muted` | `#a4a4a4` | `#69655f` | Secondary text |
| `--line` | `#343434` | `#dcd9d3` | Borders |
| `--hover` | `#2c2c2c` | `#e8e5df` | Hover surfaces |
| `--input` | `#222222` | `#ffffff` | Input backgrounds |
| `--accent` | `#a4c3ad` | `#386e55` | Highlights and drop indicators |

JavaScript and CSS communicate through attributes and classes:

- `data-theme`, `data-font`, `data-density` on the root select appearance rules.
- `[hidden]` removes inactive screens/panels from layout using `display:none !important`.
- `aria-current="page"` highlights navigation.
- `data-columns="2"` selects a two-column canvas/grid; `.panel-wide` spans both columns.
- `.editing-layout` exposes editing controls; `.selected`, `.dragging`, `.drop-target` and `.active` show interaction states.
- `--depth` supports block indentation; inline styles also supply chart dimensions and certain navigation offsets.
- `.phone-keyboard` on body hides mobile navigation when the viewport shrinks around a focused input; `--phone-viewport-height` constrains dialogs.

At 760px and below, the sidebar disappears, bottom navigation takes over, composed layouts become one column, and dialogs become bottom sheets. `mobile.css` targets controls of at least 44px and uses 16px input text. Narrower rules also exist at 500px, 380px and 360px; an earlier home-grid breakpoint exists at 1000px.

Typography is mixed deliberately: system/sans fonts for much of the UI, Georgia/Times for editorial page titles, and root font preference selectors. Later explicit title rules mean changing `data-font` alone does not necessarily change every visible font.

To diagnose a visual change: inspect the element → identify its class/attributes → check the browser's computed style → locate the winning selector → check later rules and media queries. This is especially useful here because CSS is layered rather than split into isolated components.

## 8. Supporting files and tests

| File/group | Purpose |
|---|---|
| `login.html`, `login.js` | Local account setup, password login and Remember me |
| `hosted_form.js` | Hosted email-link request UI, substituted for local login script |
| `hosted_callback.html`, `hosted_login.js` | Email-link callback and session exchange |
| `hosted_ui.js` | Hosted mode flag and UI capability/copy adjustments |
| `backend/postgres.py` | Narrow adapter translating SQL idioms used by this app; not a general ORM |
| `backend/postgres_schema.sql` | Hosted schema, ownership policies, indexes and permissions |
| `backend/supabase-ca.crt` | CA certificate for verified hosted database TLS |
| `backend/exercise_catalogue.py` | Shared built-in exercise names |
| `backend/create_demo_database.py`, `demo.ps1` | Generate and run fictional test records separately |
| `phone.ps1` | Demo server for localhost USB forwarding or explicit private-LAN testing |
| `backend/hosted_sql_check.py` | Generates hosted SQL checks; not part of normal browser rendering |
| `requirements.txt` | Hosted psycopg dependency |
| `backend/test_app.py`, `test_features.py`, `test_journal.py` | Record validation, persistence, templates, sessions and backup behavior |
| `backend/test_http.py`, `test_phone.py` | HTTP/auth routes, origin checks, retry behavior and install assets |
| `backend/test_workspace_nutrition.py`, `test_workspace_revision.py` | Nutrients, layout validation, conflict protection and record-view pagination |
| `backend/test_hosted.py`, `test_hosted_postgres.py` | Hosted identity/transport and real PostgreSQL isolation/concurrency checks |
| `frontend/test_voice.cjs`, `test_set_save.cjs` | Voice parsing and set-submit behavior |
| `frontend/test_workspace_store.cjs`, `test_phone_drafts.cjs` | Layout save queue/recovery and device drafts |

## 9. Where to start when changing something

| Intended change | Start here | Also inspect |
|---|---|---|
| Overall colors/spacing | Final theme block in `style.css` | `mobile.css`, root appearance attributes |
| A set field or save behavior | `index.html`, `app.js` | `workspace.js`, `entry_experience.js`, `draft_store.js`, backend validation |
| An Overview statistic | `loadOverview()` in `app.js` | `overview()` in `backend/app.py`, `screen_layouts.js` |
| Built-in panel movement | `screen_layouts.js` | `workspace_store.js`, `features.py` workspace validator, panel CSS |
| A new custom block type | `workspace_pages.js` | `features.py` validator; `record_views.js` if it queries records |
| Journal form | `journal.html`, `journal.js` | `journal.py`, draft handling and nutrition hooks where relevant |
| A new database field | Owning Python domain module | SQLite migration, PostgreSQL schema, validation, backup/restore and frontend |
| Mobile keyboard/dialog issue | `mobile.js`, `mobile.css` | Original dialog CSS and the module opening/moving the form |

The principal maintenance difficulty is implicit coupling: classic scripts share globals, listeners react to shared events, and some modules move DOM owned by other files. For example, `journal.js` also enhances body charts, while `workspace.js` also owns the set dialog. Follow the actual event and function path instead of assuming each filename owns only one feature.

Suggested reading order: `index.html` → `app.js: showRoute/loadOverview/set submit` → `backend/app.py: do_GET/do_POST/save_set` → `workspace.js` → `workspace_pages.js` and `screen_layouts.js` → `workspace_store.js` → final CSS theme rules and `mobile.css`.
