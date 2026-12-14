# Study Desk

A homework planner that lives in your own Google Sheet and Google Calendar.

You list your assignments in a sheet. Study Desk sorts them, plans homework blocks on your calendar around everything else you have going on, and gives you a website with tonight's plan, a focus timer and a bunch of study tools. You can make it any color you like.

Everything runs in your own Google account. Nothing is sent anywhere else, and nobody else can see your sheet, calendar or website unless you share them.

## What it does

- **Sorts your list for you.** Every time you edit the sheet, assignments sort by due date, then importance, then class, then how long they take.
- **Plans your calendar.** It puts homework blocks on a separate "Study Desk" calendar, around your own events (practice, work, appointments). It spreads big things over several nights so no night gets too heavy, adds spaced review sessions before tests, and re-plans on its own whenever the sheet or your calendar changes.
- **Shows your week.** A "This Week" tab shows how many hours of homework each day has, plus your estimated bedtime and sleep.
- **Learns how long things take.** Leave the time blank and it fills in a guess. Once you log real minutes, it learns from how long that kind of work actually took you.
- **Sends you two short emails.** A plan for tonight every morning, and a preview of the week on Sunday evening. Both can be turned off.
- **Focus mode.** A focus timer in the sheet (Study Desk menu > Focus timer) and on the website. Minutes you focus on an assignment are logged to it.
- **Finals mode.** Set an end date on the website and it pauses extras and test prep so the planner only plans school work until finals are over.
- **The website.** Tonight's plan and the week ahead, plus:
  - Focus: a timer with session tracking and a short reset list for breaks
  - Schedule: add an event (with travel time before and after) straight to your calendar
  - Practice: track practice questions by class and topic and see what to drill next
  - Deadlines: big deadlines with a countdown
  - Music (any Spotify playlist), a Desmos calculator, a whiteboard, and study methods
  - Ask Claude: opens Claude with your assignment and tonight's plan already filled in
  - A workout tracker, grades, and a follow-ups list (people to email back)
  - A color and font picker

## Set it up (about 10 minutes)

You need a Google account. A personal one is easiest, because some school accounts block Apps Script web apps or outside email.

1. **Make a new Google Sheet.** Go to [sheets.new](https://sheets.new) and name it something like "Study Desk".
2. **Open the script editor.** In the sheet, click **Extensions > Apps Script**.
3. **Add the code.**
   - Delete what's in `Code.gs` and paste in everything from [`src/Code.gs`](src/Code.gs).
   - Click the **+** next to Files, pick **HTML**, and name it exactly `Dashboard` (the editor adds `.html`). Delete what's in it and paste in everything from [`src/Dashboard.html`](src/Dashboard.html).
   - Click the save icon.
4. **Set your time zone.** Click the gear (**Project Settings**) on the left and pick your time zone. The planner uses it for every time it writes.
5. **Run setup.** Go back to the editor (the `< >` icon), pick `setUp` in the function menu at the top, and click **Run**. Google will ask you to allow access to your sheet, calendar and email. If it says "Google hasn't verified this app", click **Advanced > Go to Study Desk (unsafe)**. That warning shows for any script you write yourself; this one only runs in your account.

   Setup builds the tabs, makes the "Study Desk" calendar and turns on the automatic sorting, planning and emails.
6. **Turn on the website.** Click **Deploy > New deployment**. Click the gear next to "Select type" and pick **Web app**. Set:
   - Execute as: **Me**
   - Who has access: **Only myself**

   Click **Deploy**, then copy the web app link and bookmark it. You can also get it any time from the sheet: **Study Desk menu > Open the website**.

That's it. Go back to the sheet and reload it, and you'll see a **Study Desk** menu.

## Using it

**The Assignments tab.** One row per assignment. You only need a due date, class, type and name. Everything else fills in:

| Column | What it's for |
| --- | --- |
| STATUS | Not Started, In Progress, Complete (done but not turned in) or Submitted |
| DUE DATE / DUE TIME | Blank time means due at the start of school |
| CLASS / TYPE | Pick from the dropdowns |
| TO DO | Ticked means plan it. Untick something to leave it off the calendar |
| IMPORTANCE | High, Medium or Low. Filled in from the type if blank |
| EST. MIN | How long you think it will take. Filled in if blank |
| MIN DONE | Minutes you've worked on it (the focus timer fills this in) |
| MIN LEFT | Worked out for you. Type a number over it and EST. MIN updates to match |

Change a row to **Submitted** when you turn it in and it drops off the plan.

**Other tabs** setUp makes for you:
- **Extras**: non-school work (applications, test prep, side projects), planned the same way and shown separately on the website.
- **Grades**: put in your grade for each class. Classes under 90% get planned a little higher.
- **Deadlines**: big dates you want a countdown for.
- **Follow-ups**: people to get back to, with a next date.
- **This Week**: filled in for you.

**Your calendar.** Homework blocks go on the "Study Desk" calendar only. Your own calendars are never changed, with one exception: if one of your own study events (named like "SAT practice" or "review") overlaps something, it slides to the next free slot. Turn that off with `MOVE_MY_STUDY_EVENTS: false`.

## Choosing your colors

Open the website and click the **gear** at the top.

- **Presets**: pick one of eight color sets (Ink blue, Forest, Plum, Ocean, Terracotta, Rose, Slate, or Night for dark mode).
- **Your own colors**: use the three color pickers.
  - *Main color*: buttons, headings and highlights
  - *Highlight*: the lighter accent used for tags and progress bars
  - *Background*: pick a dark background and the site switches to light text on its own
- **Headings**: Elegant serif, Clean, or Classic.
- **Your name**: used in the greeting.
- **About you**: a line like "high school junior" that the Ask Claude button passes along.

Click **Save**. Your colors are saved to your sheet, so they follow you to any device, and your emails and the sheet's focus timer use your main color too. **Back to default colors** goes back to Ink blue.

Class colors (the colored tags on assignments and calendar blocks) are set in `CONFIG.CLASSES`, below.

## Making it yours: CONFIG

Everything you might want to change is in the `CONFIG` block at the top of `Code.gs`. Change what you want, save, and run `setUp` again so the sheet picks it up. The main ones:

| Setting | What it does |
| --- | --- |
| `CLASSES` | Your classes, their colors on the website and their color on the calendar |
| `TYPES` | Kinds of work, with a default importance and time guess for each |
| `DAY_START` | Earliest homework start for each day of the week |
| `DAY_CAP_MINUTES` | Most homework to plan on each day |
| `WORK_END`, `OVERFLOW_END` | Normal latest end, and the hard latest end on a heavy night |
| `WAKE_TIME`, `EARLIEST_BEDTIME` | Used for the bedtime and sleep estimate |
| `SETTLE_MINUTES` | Free time after you get home from something before homework starts |
| `BREAK_MINUTES` | Break between blocks |
| `DAYS_OFF`, `BREAKS` | Days with no school, planned like weekends |
| `CALENDAR_NAME`, `CALENDAR_COLOR` | The calendar the planner writes to |
| `EXTRA_BUSY_CALENDARS` | Other calendars to plan around, like a subscribed school calendar |
| `REMINDER_MINUTES` | Popup reminder before each block |
| `DAILY_EMAIL`, `WEEKLY_EMAIL` | Turn the emails on or off, and pick the hour |
| `SHOW_GYM`, `GYM_GOAL`, `GYM_WORD` | The workout tracker. Calendar events starting with `GYM_WORD` count as a workout |
| `EXTRAS_LABEL` | What the second view on the website is called |
| `WEB_KEY` | An optional extra lock for the website (see Privacy) |

## Privacy

- Your sheet, calendar and website stay in your Google account. The script has no outside server.
- Deploy the website as **Only myself** so only you can open it while signed in.
- If you'd rather deploy it to "Anyone with a Google account" (say, to open it on a device where you're signed in to a different account), set `WEB_KEY` to a long random string and add `?k=` plus that string to the end of your link. Without it the site shows "Not found".
- The website loads fonts from Google Fonts, the Desmos calculator from Desmos, and music from Spotify when you use those tools.
- Don't share a copy of your sheet with the script attached if your assignments are private. To share Study Desk with a friend, send them this repo.

## Updating

When a new version comes out, paste the new `Code.gs` and `Dashboard.html` over yours, but keep your own `CONFIG` block. Then use **Deploy > Manage deployments**, click the pencil, pick **New version** and click **Deploy**, so your website link stays the same.

## For developers (optional)

If you use [clasp](https://github.com/google/clasp), `src/` is ready to push: create a sheet-bound project, set `rootDir` to `src` in `.clasp.json`, and run `clasp push`. `src/appsscript.json` sets the V8 runtime and an "Only myself" web app.

## Troubleshooting

- **No Study Desk menu**: reload the sheet. If it's still missing, run `setUp` again from the script editor.
- **Nothing shows on the calendar**: make sure the assignment has a due date and TO DO is ticked, then use **Study Desk menu > Re-plan my calendar now**.
- **Times are off by a few hours**: check the time zone in Project Settings, then run `setUp` again.
- **The website says "Not found"**: you set `WEB_KEY`. Add `?k=` and your key to the link.
- **Changes to the code don't show on the website**: make a new version under **Deploy > Manage deployments**.

## License

MIT. See [LICENSE](LICENSE). Use it, change it, share it.
