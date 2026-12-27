# Rexolve Agency

The production application is built from this repository and hosted by the existing Vercel project. Supabase project `bvwfkpehdacoauhexaaz` is the only supported authentication and database backend.

## Local development

Copy `.env.example` to `.env`, then set the Supabase publishable key from the project dashboard. The service-role key is needed only for server-side booking and enquiry handlers; never use a `VITE_` prefix for it.
`SUPABASE_DB_URL` is only for local Drizzle tooling and is not required by the deployed application.

```sh
bun install --frozen-lockfile
bun run dev
```

## Validation and build

```sh
bun run typecheck
bun run test
bun run build
```

The production build uses Nitro's Vercel preset. Browser authentication persists in browser storage; authenticated server functions receive and validate the user's Supabase access token before reading admin data.

## Production environment

Set these variables in the existing Vercel project for every environment that runs the app:

- `VITE_SUPABASE_URL` and `SUPABASE_URL`: `https://bvwfkpehdacoauhexaaz.supabase.co`
- `VITE_SUPABASE_PROJECT_ID` and `SUPABASE_PROJECT_ID`: `bvwfkpehdacoauhexaaz`
- `VITE_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_PUBLISHABLE_KEY`: the matching publishable key from that Supabase project
- `SUPABASE_SERVICE_ROLE_KEY`: server-only, for existing server handlers; never expose it to browser code
