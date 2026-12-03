# FitnessOS

### A personal workspace for the body.

Log a set in seconds. See the work behind your progress. Bring training, food, body measurements, routines, and daily notes into one place that feels good to use on a phone.

[Open the hosted app](https://aviksfitnessos.vercel.app) · [Explore the changelog](CHANGELOG.md) · [Read the project direction](AGENTS.md)

> **Project status:** Working personal prototype. The hosted app uses invited email links; public registration is closed. Some interactions still need real phone acceptance testing.

## What you can do

| Area | Current experience |
| --- | --- |
| **Training** | Log strength sets with recent exercises, load adjustments, repeat actions, history, and progress views. A device queue keeps new sets visible while uploads are pending. |
| **Nutrition** | Record meals, track calories and nutrients, reuse personal foods, and set a daily protein goal. |
| **Body & journal** | Record weight and measurements, water, sleep, steps, mood, energy, and daily check-ins. Browse activity by date. |
| **Routines** | Save exercises, workouts, and days to make repeated sessions easier. |
| **Pages** | Create personal pages and subpages with writing blocks, checklists, links, media embeds, and live recent-record blocks. |
| **Your space** | Choose an appearance, font, layout, and display name. Use the app as an installable phone web app. |

The interface uses classic browser JavaScript and CSS. A Python HTTP layer handles authentication and records. The local version stores data in SQLite; the hosted version uses private, account-owned PostgreSQL tables in Supabase. Vercel serves the hosted Python app and browser assets.

```text
frontend/   Browser UI, Pages, phone styling, and local set queue
backend/    Python handlers, storage, domain logic, and tests
api/        Vercel's Python entry point
databases/  Ignored local SQLite files
markdowns/  Implementation notes, plans, and demo guides
```

## Try it locally

Requires Python. From the repository root in PowerShell:

```powershell
python -m backend.app
```

Open **http://127.0.0.1:8000**. The local app uses its own SQLite account and data; it does not connect to your hosted account. Stop the server with Ctrl+C.

For a populated walkthrough using **fictional** records, create the demo database once, then launch it:

```powershell
python -m backend.create_demo_database
. .\demo.ps1
```

On subsequent runs, use only `. .\demo.ps1`. Open **http://127.0.0.1:8001** and sign in with **Demo Athlete** / **DemoPass123!**. The generator refuses to overwrite an existing database. See [the demo database guide](markdowns/DEMO_DATABASE.md) for the data and alternate port instructions.

## A five-minute demo

1. Open **Home** to see the training summary, streak, and recent activity.
2. Use **Log a set**; show recent exercise selection and the save state. The keyboard shortcut is **Ctrl+Shift+K** where the browser allows it.
3. Open **History** and use a previous set again.
4. Visit **Nutrition** and **Daily journal** to show how training sits alongside food and recovery.
5. Create a **Page**, write a note, and add a live recent-sets block.
6. Open **Settings** to show appearance, typography, and the saved display name.

For a dependable presentation, use the fictional local database to browse established history. The hosted account is useful for showing email sign-in and cross-device persistence after you have checked its login on your own device.

## Data and current limits

- Hosted access is invitation only. The sign-in page sends an email link to the invited address; Google sign-in is not offered in the current UI.
- New strength sets first commit to an account-scoped IndexedDB queue, then upload while the app is open. The UI distinguishes pending, rejected, and confirmed sets. Other record writes still require a connection.
- The queue is a bounded reliability feature, not a complete offline copy of the account. A browser storage clear or eviction can remove unsent sets. The installed app still needs the network to relaunch and authenticate.
- Hosted photos use private storage, but hosted JSON backups exclude photo files. Media links embedded in Pages are external HTTPS URLs.
- Voice commands, predictive training guidance, and adaptive reminders are future work. A voice parser exists in source, but there is no current voice-prompt workflow in the app.

See [local set sync](markdowns/LOCAL_SET_SYNC.md) for the exact upload model and remaining device checks. The [changelog](CHANGELOG.md) records shipped increments and historical decisions.

## Why this exists

FitnessOS started with a simple question: *what if recording your health felt as natural as writing in your own notebook?* It is a learning project and a product experiment, built to make daily entry fast while giving past records a useful home.
