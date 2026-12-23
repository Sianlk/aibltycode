BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;
SELECT plan(4);
INSERT INTO auth.users (id, email, raw_user_meta_data)
  VALUES ('00000000-0000-4000-8000-000000000001', 'bootstrap@example.invalid', '{"mode":"pro"}');
INSERT INTO auth.users (id, email, raw_user_meta_data)
  VALUES ('00000000-0000-4000-8000-000000000002', 'owner@example.invalid', '{"mode":"pro"}'),
         ('00000000-0000-4000-8000-000000000003', 'other@example.invalid', '{"mode":"pro"}');
SELECT is((SELECT count(*) FROM public.user_roles
  WHERE user_id IN ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003')
    AND role = 'user'), 3::bigint, 'all new accounts receive the standard role');
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated"}';
SELECT is((SELECT count(*) FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000002'), 1::bigint, 'owner can see own profile');
SELECT is((SELECT count(*) FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000003'), 0::bigint, 'ordinary account cannot see another profile');
RESET ROLE;
SET LOCAL ROLE anon;
SET LOCAL request.jwt.claims = '{"role":"anon"}';
SELECT ok(CASE WHEN has_table_privilege(current_user, 'public.profiles', 'SELECT')
   THEN (SELECT count(*) FROM public.profiles WHERE id = '00000000-0000-4000-8000-000000000002') = 0
   ELSE TRUE END, 'anonymous request cannot see profile');
RESET ROLE;
SELECT * FROM finish();
ROLLBACK;
