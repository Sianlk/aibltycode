# Database release check

Run from the repository root on a disposable machine with Docker and Supabase CLI 2.122.1:

```sh
supabase db start
supabase test db
supabase stop --no-backup
```

This checks that a clean database accepts every migration and verifies profile visibility with synthetic accounts. It does not connect to a hosted project, restore a customer database, or test billing, Edge Functions, browser sessions or production traffic. Run it only against the local test database; never use `--linked` or a hosted database URL for this test.

Before a live cutover:

1. Restore the authorised backup into a private, isolated staging instance. Verify matching PostgreSQL versions and storage objects, record counts and preserved user/account ownership.
2. Reconcile existing administrator assignments with the owner. Confirm approved accounts through a trusted operator before enabling signup. Standard signups must not receive administrator roles.
3. Verify signing in, recovery, logout, adult registration rules, account deletion and profile isolation using test accounts. Check configured Edge Functions and billing against an isolated test environment.
4. Confirm the production hosting, TLS, rollback and backup paths before switching traffic.
