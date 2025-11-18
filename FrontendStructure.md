# Frontend Structure

This document describes how the Bun/Vite PWA is organized and how features attach to the Eden Treaty API layer. Use it alongside `Features.md`, `DatabaseSchema.md`, and `User_Stories.md` when planning changes.

## Toolchain & Conventions

- **Runtime/build:** Bun drives Vite dev server and build scripts (`bun install`, `bun dev --filter client`, `bun run build:client`). Testing utilities should stay Bun-compatible as well.
- **UI stack:** React + TypeScript + Tailwind CSS with shadcn/ui primitives. Components live next to domain-specific wrappers instead of a global atomic library.
- **Styling:** Tailwind handles layout/spacing while shadcn components contribute accessible primitives (`Button`, `Dialog`, `Tabs`, etc.). Keep overrides in `components/common` and extract shared tokens through Tailwind config.
- **State + data:** Lightweight store modules (Zustand or similar) orchestrate Eden Treaty data, offline cache, and UI state (toasts, timers, etc.).
- **Routing:** React Router v6 nested routes defined in `src/router.tsx`; entry point is `src/main.tsx`.
- **PWA:** Service worker + manifest via Vite PWA plugin. Offline queue + storage helpers live under `lib/pwa`.

## Directory Overview

```text
src/
  main.tsx                # Bun/Vite entry
  router.tsx              # React Router config + loader wiring

  lib/
    eden/
      client.ts           # Eden Treaty client factory (baseURL, auth headers)
      hooks/
        useAuth.ts        # login/logout + session hydrate
        useEvents.ts      # list event metadata
        useEventLive.ts   # subscriptions for live scoring + timers
        useStation.ts     # station assignment + connection info
        useScores.ts      # CRUD around scores/issues
    pwa/
      offlineQueue.ts     # queue outbound score mutations when offline
      storage.ts          # IndexedDB/localStorage helpers with schema guards

  store/
    authStore.ts
    activeEventStore.ts
    stationStore.ts
    timerStore.ts
    notificationStore.ts

  components/
    ui/                   # Generated shadcn primitives (`button.tsx`, `card.tsx`, etc.)
    layout/
      AppShell.tsx
      StaffShell.tsx
      StationShell.tsx
    common/
      Button.tsx          # shadcn wrapper w/ Tailwind presets
      Card.tsx
      Modal.tsx
      Tabs.tsx
      Badge.tsx
      Toast.tsx
    auth/
      LoginForm.tsx
      RoleSelector.tsx
    event-public/
      EventHero.tsx
      CategoryTabs.tsx
      LeaderboardTable.tsx
      AthleteDetailDrawer.tsx
    athlete-self/
      AthleteSummaryCard.tsx
      StationScoreList.tsx
    station/
      StationHeader.tsx
      ConnectionStatus.tsx
      AthleteList.tsx
      QRScanner.tsx
      ScoreForm.tsx
      RecentScoresPanel.tsx
      FlagIssueModal.tsx
    staff/
      EventWizard/
        EventBasicsStep.tsx
        EventStructureStep.tsx
        ScoringRulesStep.tsx
        ReviewStep.tsx
      LiveControl/
        TimerControlPanel.tsx
        LiveLeaderboard.tsx
        CompletionStatusCards.tsx
        NotificationComposer.tsx
        NotificationFeed.tsx
      Issues/
        IssueFilterBar.tsx
        IssueTable.tsx
        IssueDetailDrawer.tsx
      Reports/
        ResultsExportPanel.tsx
        OrganizerStatsCards.tsx
      Logs/
        ActivityLogList.tsx
        ScoreHistoryTimeline.tsx

  pages/
    HomePage.tsx
    LoginPage.tsx
    PublicEventPage.tsx           # /events/:slug
    AthleteSelfPage.tsx           # /a/:token
    Staff/
      StaffHomePage.tsx           # /staff
      EventListPage.tsx           # /staff/events
      EventDashboardPage.tsx      # /staff/events/:id
      EventSetupWizardPage.tsx    # /staff/events/new
      EventSetupAthletesPage.tsx  # /staff/events/:id/setup/athletes
      EventSetupQRPage.tsx        # /staff/events/:id/setup/qr
      EventLivePage.tsx           # /staff/events/:id/live
      EventIssuesPage.tsx         # /staff/events/:id/issues
      EventReportsPage.tsx        # /staff/events/:id/reports
      EventLogPage.tsx            # /staff/events/:id/log
    Station/
      StationEntryPage.tsx        # /station
      StationDashboardPage.tsx    # /station/:eventId/:stationId
      StationScorePage.tsx        # /station/:eventId/:stationId/score/:athleteId
```

## Eden Integration

1. **Client bootstrap (`lib/eden/client.ts`):**
   - Instantiate `createEdenTreaty<typeof router>` with Bun-friendly `fetch`.
   - Inject auth token from `authStore` so hooks remain stateless.
   - Share interceptors for logging and offline retries.
2. **Hooks (`lib/eden/hooks`)** wrap Eden endpoints with React-friendly behavior:
   - `useEvents` hydrates `activeEventStore` and exposes `createEvent`, `list`, `getBySlug`.
   - `useScores` batches optimistic submissions; if offline the hook pushes payloads to `offlineQueue`.
   - `useEventLive` multiplexes SSE/WebSocket streams into Zustand stores (`timerStore`, `notificationStore`).
3. **Usage pattern:**

```tsx
// StationScorePage.tsx
const { submitScore, flagIssue, scores, isSyncing } = useScores(eventId, stationId);

const handleSubmit = async (payload: ScorePayload) => {
  await submitScore(payload);       // calls eden.scores[eventId][stationId].post()
  toast.success("Score saved");     // uses shadcn Toast + notificationStore
};
```

Follow this pattern whenever a component needs server data: hook -> store -> UI. Do not call Eden directly from pages/components unless a new hook is required.

## Layout & Routing Notes

- `AppShell` handles global nav + toasts; `StaffShell` and `StationShell` wrap role-specific routes with guards.
- `router.tsx` defines route objects pointing to `pages/*`. Use loaders/actions for data prefetch when SEO or skeleton states matter; otherwise rely on Eden hooks inside components.
- Access control is enforced through `authStore` tokens and `useAuth` guard helpers. Redirect unauthenticated users using React Router navigation inside `useEffect`.

## shadcn + Tailwind Usage

- Generate primitives with `bun dlx shadcn-ui@latest add button input ...` (committed under `components/ui`). Do not edit generated files without documenting overrides.
- Domain wrappers (`components/common/Button.tsx`, etc.) should:
  1. Re-export shadcn primitives with project typography/spacing defaults.
  2. Accept `variant` props that map to Tailwind classes defined in `cn` helper.
- Keep layout utilities in `App.css` minimal; prefer Tailwind classes inside components.
- For gradient backgrounds or scoreboard theming referenced in `Features.md`, encapsulate tokens in Tailwind `theme.extend`.

## State & Offline Data Flow

- Zustand stores keep Eden responses normalized:
  - `activeEventStore` caches metadata and computed fields (heat counts, station order).
  - `stationStore` tracks currently scanned athlete, connection quality, and offline queue status.
  - `timerStore` mirrors server timer ticks from `useEventLive`.
- `lib/pwa/offlineQueue.ts` stores pending mutations and replays them when `navigator.onLine` becomes true; `useScores` listens for replay callbacks to refresh data.
- Use `notificationStore` with shadcn `Toast` + `NotificationFeed` for consistent user feedback.

## Pages & Flows

- **Public flows** (`HomePage`, `PublicEventPage`, `AthleteSelfPage`) consume read-only Eden endpoints with caching friendly settings.
- **Staff flows** follow the wizard/monitor pattern described in `Features.md`. Each step component writes to stores and uses Eden mutations guarded by role permissions defined on the API.
- **Station flows** prioritize offline-first UX: `ConnectionStatus` reflects Eden hook status, `ScoreForm` writes to offline queue, `RecentScoresPanel` uses `useScores`' streaming updates.

## Development Commands

```bash
bun install                       # install deps
bun dev --filter client           # run Vite + Tailwind in dev
bun run lint:client               # lint React + TypeScript
bun run test:client               # component/unit tests (Vitest)
bun run build:client              # Vite build w/ PWA plugin
```

Keep this structure updated as new features land. When adding modules, note their Eden integration points and whether they require shadcn primitives or Tailwind tokens so the team can navigate the frontend quickly.
