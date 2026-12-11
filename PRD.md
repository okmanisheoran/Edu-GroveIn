# Product Requirements

## 1. Product summary

LockIn Grove is a friendly study-planning and focus companion. It helps students turn studying into manageable steps and recognize steady effort without relying on pressure or punitive streaks.

## 2. Problem and audience

Students may find it difficult to decide what to work on, maintain focus, and notice incremental progress. The primary audience is students who want a calm, approachable way to organize study tasks and routines.

## 3. Product goals

- Make it quick to choose a small, achievable next step.
- Provide simple tools for organizing tasks and weekly study time.
- Encourage focused work and restorative breaks.
- Show progress in an encouraging, understandable way.
- Keep the demo usable without an account or network service.

## 4. User needs

- As a student, I want to see today's small goals so I can get started without planning everything from scratch.
- As a student, I want a focus timer with a break option so I can work in a bounded session.
- As a student, I want to add, edit, complete, prioritize, and reorder tasks so I can manage my workload.
- As a student, I want to arrange study blocks in a weekly timetable so I can see my plan at a glance.
- As a student, I want to review activity and completed focus sessions so I can recognize my progress.
- As a student, I want to personalize the experience and export or reset local data so I remain in control of this demo's data.
- As a student, I want to send optional feedback so I can share what would make the experience better.

## 5. Functional requirements

1. **Home and navigation:** provide a responsive landing page, navigation to the feature pages, and a clear path into the demo.
2. **Profile entry:** provide a simulated signup/login experience and a guest path. Do not represent the demo as real authentication.
3. **Today:** show daily quests, completion state, progress, streak information, and positive feedback. Include the daily eco-task and gift interaction.
4. **Focus:** provide selectable focus and break durations, start/pause/reset behavior, and visual progress. Completed sessions contribute to progress.
5. **Planner:** allow users to create, edit, complete, delete, prioritize, and reorder study tasks.
6. **Timetable:** show a weekly schedule, support editing schedule blocks, and provide exam and chill templates.
7. **Progress:** summarize study activity, focus, levels, badges, and the forest collection.
8. **Forest Friends:** provide wildlife/environment information and an optional pledge checklist.
9. **Feedback:** accept a rating, category, message, and optional email; validate required fields and store the entry locally.
10. **Settings:** allow profile and theme preferences, reduced-motion preference, local data export, and local data reset. Reminder and sound controls must be identified as preferences only unless those capabilities are implemented.
11. **Persistence and privacy:** retain demo state in the current browser using localStorage. Do not transmit personal or study data to a server.

## 6. Non-functional requirements

- Responsive layouts for common mobile and desktop viewport sizes.
- Keyboard access and visible focus for interactive controls; announce transient feedback accessibly.
- Respect reduced-motion preferences and the saved reduced-motion setting.
- Use supportive language and avoid shame-based or punitive feedback.
- Handle unavailable, invalid, or full browser storage without silently claiming that data was saved.
- Keep the core demo usable without optional external fonts.

## 7. Out of scope

- Production accounts, password handling, or identity verification.
- Backend storage, account recovery, and cross-device synchronization.
- Push notifications, working sound effects, or calendar integrations.
- Social feeds, public leaderboards, and shared study rooms.

## 8. Success signals

For a future instrumented product, evaluate successful completion of a first task, focus-session starts and completions, repeat use of planning features, and user-reported clarity and encouragement. The current demo does not include analytics; do not infer these metrics from user data.

## 9. Acceptance criteria

- A visitor can enter the demo without creating an account.
- Core page actions work and persist in the same browser across reloads when browser storage is available.
- A user can export their local state and reset the demo state on the current device.
- Invalid feedback is not accepted, and storage failures are communicated.
- Primary navigation and core interactions are usable with keyboard and touch.
- Product copy does not imply that simulated authentication, reminders, sound, or cloud backup are operational.
