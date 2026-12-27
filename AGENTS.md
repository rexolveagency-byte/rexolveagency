## Production architecture

- Production deploys from this repository to the existing Vercel project and uses Supabase project `bvwfkpehdacoauhexaaz`.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and other privileged values server-only; never use a `VITE_` prefix for secrets.
- Preserve admin authorization through the caller's authenticated RLS client and the database `has_role` check.

## Booking architecture

- Admin session reads use authenticated server functions and the caller's RLS client with a server-side role check; private booking details must never cross the public boundary.
- Keep admin pages under the client-only authenticated layout and email/password sign-in at /auth; public registration is intentionally unavailable.
- Keep enquiry validation client-safe and save short enquiries to the current enquiries table; the legacy long-form table is retired.
- Booking mutations use server-only RPCs with a private enquiry capability and database-side schedule validation; this prevents guessed enquiry IDs and overlapping reservations.
- Project booking screens share loader-backed calendar settings and fetch time slots interactively; only safe scheduling details cross the public boundary.

## Linting rules

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.
