# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

Eazyy is a laundry/dry cleaning service SPA built with React 18 + TypeScript + Vite + Tailwind CSS. The backend is entirely cloud-hosted on Supabase (PostgreSQL, Auth, Edge Functions) with Stripe for payments. There is no local backend server to run.

### Development commands

See `package.json` scripts:
- **Dev server:** `npm run dev` (Vite on port 3000)
- **Build:** `npm run build`
- **Lint:** `npm run lint` (ESLint with TypeScript + React plugins)
- **Preview:** `npm run preview`

### Environment variables

`src/lib/supabaseClient.ts` reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from environment and throws if missing. A `.env` file with at least placeholder values is required for the app to start:

```
VITE_SUPABASE_URL=https://placeholder.supabase.co
VITE_SUPABASE_ANON_KEY=placeholder-anon-key
```

Note: `src/lib/supabase.ts` has hardcoded Supabase credentials and is used by most of the codebase. Both client files coexist.

### Gotchas

- There is no `.gitignore` in the repository. Be careful not to commit `node_modules/`, `dist/`, or `.env`.
- ESLint reports pre-existing errors (unused vars, `no-explicit-any`, etc.) — these are in the existing codebase, not regressions.
- The codebase has no automated test suite (no test runner configured).
- Supabase Edge Functions in `supabase/` are Deno-based and deployed to Supabase cloud — they don't run locally.
- Features requiring Supabase (auth, orders, data fetching) will show errors or use fallback data when backend credentials are placeholders. The frontend UI still renders correctly.
