# High-Level Design

## 1. Purpose

LockIn Grove is a browser-based study companion that helps students build gentle, repeatable study habits. It combines lightweight planning and focus tools with positive progress feedback and an eco-themed visual experience.

## 2. Scope and assumptions

The current product is a front-end demo. It has no application server, database, or real authentication. User preferences and activity are stored in the browser's `localStorage`; data does not sync across browsers or devices. Signup, reminders, and sound controls are demonstration flows rather than connected services.

## 3. System context

```text
Student
  |
  v
Browser
  +-- Static HTML pages (home and feature pages)
  +-- Vanilla JavaScript application and local state
  +-- React/TypeScript homepage focus-tunnel experience
  +-- CSS, assets, and optional Google Fonts
  |
  +-- Browser localStorage (current device only)

Vite: local development server and multi-page production build
```

## 4. Major components

- **Page shell and navigation:** `index.html` and the HTML files in `pages/` provide page roots and identify the current view with `data-page`.
- **Feature application:** `js/app.js` renders shared navigation and page content, attaches interactions, and coordinates study, planning, progress, profile, and feedback behavior.
- **Homepage experience:** `src/main.tsx` mounts the React/TypeScript homepage interaction. The rest of the feature pages remain implemented with HTML and vanilla JavaScript.
- **Presentation and assets:** `css/`, `index.css`, `components/`, and `public/` contain styles, UI components, and static assets.
- **Persistence:** `js/app.js` reads and writes the `lockin-grove-v1` localStorage record. Save and parse failures are surfaced in the browser UI or console.
- **Build:** Vite discovers feature-page HTML files and builds them alongside the home page.

## 5. Key flows

1. The browser loads a page and its styles and scripts.
2. The feature application reads saved state or initializes demo state.
3. The application renders the shared shell and the selected feature page.
4. User actions update in-memory state and persist it to localStorage.
5. Progress views derive their summaries from the saved activity and session data.
6. Settings allow users to export their local data or reset it on the current device.

## 6. Quality attributes and constraints

- **Privacy:** current data remains in the browser; there is no remote data submission. Passwords are not stored.
- **Accessibility:** use semantic controls, keyboard-operable interactions, visible focus, live feedback, and reduced-motion support.
- **Resilience:** malformed or unavailable saved data should not prevent the demo from opening; save failures should be communicated.
- **Compatibility:** serve the static build over HTTP(S) in a modern browser. Browser storage availability and capacity are environment-dependent.
- **Maintainability:** keep page routing and state behavior consistent with the existing multi-page structure.

## 7. Future evolution

Cloud accounts, synchronization, notifications, or shared study features would require explicit product decisions and a separately designed backend. Such additions should define authentication, authorization, retention, consent, data migration, and recovery before implementation. They are not part of the current architecture.
