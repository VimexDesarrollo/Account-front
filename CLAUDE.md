# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start Next.js dev server on port 3000
npm run build        # Production build
npm run type-check   # TypeScript check (tsc --noEmit)
npm run lint         # ESLint
npm run test         # Run all tests once (Vitest)
npm run test:watch   # Vitest in watch mode

# Run a single test file
npx vitest run src/components/__tests__/SearchBar.test.tsx
```

**Environment variable required:**
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api  # in .env.local
```

## Architecture

### Request flow
Next.js never calls Google APIs directly. All data goes through the Django backend at `http://localhost:8000/api`. The frontend is purely a display layer.

`apiClient` (`src/lib/api.ts`) — Axios instance with:
- JWT `Bearer` token injected automatically from `localStorage`
- Silent token refresh on 401 (deduped with a shared `refreshPromise`)
- Auth state broadcast via `window.dispatchEvent(new Event('vimex-auth-changed'))` so hooks react without a page reload

### Authentication
Google OAuth completes on the Django backend. The callback redirects to the frontend with `#access=...&refresh=...` in the URL fragment. `AuthBootstrap` (`src/components/AuthBootstrap.tsx`) runs on every page, reads the fragment, stores the tokens in `localStorage`, and redirects to `/`. The `useCurrentUser` hook in `src/lib/hooks.ts` is the single source of truth for the logged-in user object (role included).

User roles: `superadmin`, `admin`, `contadora`. Role-gated UI checks `user.role` directly — there is no separate auth context.

### Layout
`ConditionalLayout` wraps all pages. The icon sidebar (`Sidebar.tsx`) shows on every route except `/login`. Pages: `/` (search), `/propiedades`, `/propietarios`, `/estados`, `/ajustes/categorias`.

### Module structure
Each route under `src/app/` is self-contained:
- `page.tsx` — data fetching (inline `useQuery`/`useMutation`), state, and wiring
- `components/` — presentational components that receive props
- `types.ts` — TypeScript types for that module
- `constants.ts` — empty form defaults and static values

Shared components live in `src/components/`. Shared types (GoogleSheet, User, SearchResult…) live in `src/types/index.ts`. API service functions are in `src/lib/services.ts`.

### Expense categories and Drive auto-fill
`ExpenseCategory` and `CategoryDriveFile` types are defined in `src/app/estados/types.ts` and used across modules. The query key `['expense-categories']` is shared between `page.tsx` (search module) and `estados/page.tsx` — invalidating it in one place updates the other.

When a user selects category `property_management` in `LineModal`, the button "↓ Obtener de Drive" calls `POST /api/expense-categories/{id}/autofill/` with `{ section_id }`. The backend resolves the property's `nom_code` and the section's `period_start` to look up the PM FEE MXN from the linked Excel file.

### TanStack Query conventions
- `staleTime: 60_000` for property/owner lists; `staleTime: 5 * 60_000` for categories
- `queryClient.invalidateQueries` is the standard way to refresh after mutations
- The spreadsheet search result is stored under key `['spreadsheet-search-results']` and updated incrementally inside `mutationFn` via `queryClient.setQueryData` as each file resolves

### Styling
Tailwind CSS with a custom `primary` (sky blue) and `slate` palette defined in `tailwind.config.ts`. Component class lists are typically built with `clsx` or array `.join(' ')` patterns. No CSS modules or styled-components.

### Testing
Vitest + `@testing-library/react` + jsdom. Tests live in `__tests__/` subdirectories next to the components they test. Use `vi.fn()` for mocks (globals enabled). Run a single file with `npx vitest run <path>`.
