# Low-Level Design

## 1. Technology and entry points

- **Build/runtime:** Vite, configured in `vite.config.ts`; `npm run dev` starts development and `npm run build` performs the TypeScript build and Vite production build.
- **Home document:** `index.html` loads shared styles, `js/app.js`, and `src/main.tsx`.
- **Feature documents:** `pages/*.html` declare their view through `body[data-page]` and load the shared application code.
- **Feature behavior:** `js/app.js` is a strict-mode IIFE that owns the demo state, page rendering, and event handlers.
- **Homepage interaction:** `src/main.tsx` mounts the React experience independently of the vanilla JavaScript page application.

## 2. Page selection and rendering

The shared script reads `document.body.dataset.page` and selects the corresponding feature renderer. It renders common navigation and footer content, then mounts the selected page into the page root. Internal links are generated relative to whether the current document is under `pages/`. Unknown or missing page identifiers use the not-found view.

Feature pages include Today (`dashboard`), Focus, Planner, Timetable, Progress, Forest Friends, Feedback, Settings, About, signup, and 404. Vite's configuration discovers HTML files in `pages/` and includes each as a production build entry.

## 3. State and persistence

The serialized application state is stored under the localStorage key `lockin-grove-v1`. Its current shape includes:

| Area | State fields |
| --- | --- |
| Profile | `user.name`, `user.buddy`, `user.goal`, `user.distractions`, `user.studyTime` |
| Preferences | `settings.theme`, `settings.sound`, `settings.reminders`, `settings.reduceMotion` |
| Progress | `xp`, `streak`, `longestStreak`, `lastActive`, `rainDay`, `activity`, `trees` |
| Daily activity | `completed`, `questOrder`, `giftClaimed`, `ecoCount`, `pledges` |
| Study records | `sessions`, `planner`, `timetable` |
| Feedback | `feedback` |

On startup, the application parses the saved JSON or creates initial demo state. A parse failure is logged and the application starts with fresh state. `save()` serializes current state; if the browser cannot write it, the application shows an error toast and logs the exception. State is device- and browser-specific and is not synchronized.

## 4. Main behavior

- **Activity and rewards:** quest, eco-task, and gift actions update the appropriate completion/progress fields. `markActivity()` updates the daily activity record and streak dates; XP helpers update experience and activity.
- **Focus timer:** the focus page maintains timer controls for its current session. Starting decrements the remaining time on an interval; completion records progress and a finished session. Reset and visibility-change handling prevent an abandoned timer from continuing silently.
- **Planner:** form submission validates a non-empty task title and adds a task. List actions update task completion or details, and drag/drop reorders the in-memory task list before saving.
- **Timetable:** schedule interactions create or edit blocks; template controls populate predefined schedules, and clear is confirmed before removing schedule data.
- **Feedback:** submission requires a selected rating and a minimum-length message. The entry is appended locally with its category, optional email, and timestamp.
- **Settings:** profile, theme, and preference changes are saved locally. Export serializes the current state as a downloadable JSON file; reset clears local demo data after user confirmation.

## 5. UI and safety conventions

- Use the shared toast region for short status and error feedback.
- Escape user-provided strings before inserting them into HTML templates; prefer `textContent` for plain text.
- Keep interactive controls semantic and keyboard-operable, with accessible labels/states where needed.
- Do not store passwords or imply that mock authentication creates an account.
- Do not imply that reminder or sound preferences trigger real services.

## 6. Verification

Run `npm run build` from the repository root to type-check the React/TypeScript experience and produce the multi-page Vite build. Manually smoke-test the key flows in a browser: guest entry, task creation and completion, focus timer controls, timetable editing, local export/reset, and reload persistence.

## 7. Extension points

The local persistence logic in `js/app.js` is the boundary to replace if a backend is introduced. Before doing so, define and validate a versioned state/API contract, migration behavior, authentication and authorization rules, and user consent. Keep a local-only mode or an explicit offline/error state rather than presenting failed remote writes as successful.
