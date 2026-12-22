# Independent backend release gate

## What is included
The production web and mobile clients use the Supabase-compatible API. The repository includes the 36 application SQL migrations, eight Edge Functions, frontend integration and release checks. The separate FastAPI/PostgreSQL Docker setup is not a drop-in replacement for GoTrue Auth, PostgREST, Storage, Realtime or Edge Runtime. Keep these product requirements intact if selecting a backend.

## Build and checks
- `node scripts/verify-backend-source.mjs` checks versioned backend source without contacting any server.
- `node scripts/check-release-runtime.mjs` verifies explicit ownership configuration: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY and a separately approved AIBLTY_EXPECTED_BACKEND_ORIGIN. It rejects legacy endpoints and privileged browser keys.
- With those values set, `node scripts/verify-backend-source.mjs --live-readonly` checks the approved HTTPS gateway. It does not retrieve user rows, create an account or trigger any AI or payment service.
- `npm run build:production` requires the approved explicit config before generating the web bundle. Dry runs can use synthetic config and must never be distributed.

## Before switching traffic
1. Verify an owner-controlled, isolated staging instance. For VPS self-hosting use the official Docker stack on a suitable isolated host. Do not install alongside another production workload without explicit capacity and isolation verification.
2. Identify the real source database and record schema, roles, buckets, functions and extension versions without printing user records. Save a fresh consistent backup and test recovery on staging. Do not replay migrations blindly on an existing restored schema.
3. Restore authorised data, preserving identity IDs and application relationships. Migrate Storage objects independently from bucket metadata. Verify migration history, counts, row ownership, object checks and scheduled operations.
4. Configure Auth settings, allowed redirect URLs, SMTP and signing keys; configure storage and function secrets on the server only. Verify registration, sign-in, sign-out, password reset and account removal with disposable accounts. Sessions issued by the old endpoint are not assumed to survive.
5. Compare policies and demonstrate isolation between two synthetic users; test anonymous loss of access to private data, admin access, upload/download and signed URL expiry. Repeat after account switching on the same device.
6. Test Stripe in its test environment before enabling production: checkout, failure, subscription updates and cancellation. Verify which deployed server receives and processes events with replay protection, if events are part of the release. Source-read confirms subscription lookup; it does not establish webhook parity.
7. Validate both site hostnames with HTTPS, direct navigation to learning routes, and a staged rollback. Do not change DNS until those results are verified and the live cutover is approved.
8. Run the native builds and acceptance tests against the same approved backend. Use only workspace-delivered secrets in signing workflows; never commit a certificate, database backup or private data.
