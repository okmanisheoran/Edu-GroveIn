# LockIn Grove

A warm, playful focus companion for students. LockIn Grove helps make study habits feel more doable through tiny daily quests, a grow-as-you-focus timer, gentle planning tools, and positive progress tracking.

## Run in VS Code

1. Open this folder in VS Code.
2. Run `npm install` in the integrated terminal.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Choose **Start Your Journey** to try the onboarding flow, or **I'm Back** to visit the demo dashboard.

The existing planner uses HTML, CSS, and vanilla JavaScript. Its interactive homepage tunnel uses React, TypeScript, Tailwind CSS, and Framer Motion. Vite compiles the React experience and preserves the existing planner pages. The supplied components live in `components/ui`, the shadcn CLI component directory configured by `components.json`; styles and component aliases are configured in `index.css`, `tailwind.config.js`, and `tsconfig.json`. The forest-friend avatar images are included in `public/images/forest-friends`; Google Fonts are an optional external enhancement with system fallbacks.

To add more shadcn components, use `npx shadcn@latest add <component>` from the project root.

## Pages and features

- **Home:** forest-and-Earth hero, an interactive 3D focus tunnel with touch swipes, scroll and accessible navigation controls, pointer-responsive particle trails, feature previews, gentle FAQ, and forest-friend teaser.
- **Sign up / login:** validation, password visibility, buddy picker, study preferences, and guest mode. Authentication is simulated.
- **Today:** six daily quests including an eco-task, a progress ring, streak, Forest Gift, pledge hold, XP, and friendly feedback.
- **Focus:** 15/25/45-minute sessions, break timer, growing tree, and forest tree collection.
- **Planner:** add, complete, edit, delete, prioritize, and drag-reorder tasks.
- **Timetable:** weekly schedule blocks, keyboard/click editing, drag-to-create blocks, current-hour marker, and Exam/Chill templates.
- **Progress:** activity heatmap, focus chart, levels, badges, Rain Day information, and My Forest.
- **Forest Friends:** short wildlife and environment cards, changing fact card, pledge checklist, and eco-task counter.
- **Feedback:** rating, category, message, and optional email saved locally.
- **Settings:** profile, buddy, day/night theme, preference toggles, JSON export, and local data reset.
- **About & Help** and a friendly **404** page.
- Responsive layouts, keyboard-visible focus, reduced-motion support (including the saved setting), and touch-friendly controls.

## Data and privacy

This front-end demo stores profile preferences, quests, activity, planner items, timetable blocks, focus sessions, and feedback in `localStorage` on the current browser and device. It does not send data to a server. Passwords are never stored. The login/signup UI is a mock flow, not real authentication. The reminder and sound settings are preference-only UI.

In `js/app.js`, the `save()` function and initial state are the local data adapter. Replace that adapter and the mock auth submit handler with authenticated API requests when adding a backend. Do not store plaintext passwords in browser storage.

## Future upgrades

- Secure backend authentication, encrypted cloud sync, and database-backed user profiles.
- Optional browser push notifications with clear opt-in controls.
- Friends, study rooms, and supportive leaderboards that avoid shame-based ranking.
- Calendar integrations, richer planner views, and accessible drag/resize interactions.
- More customizable quests, translated content, and user-tested accessibility improvements.
