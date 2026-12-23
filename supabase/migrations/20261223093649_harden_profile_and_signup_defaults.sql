-- Profile visibility is only needed for signed-in accounts.
ALTER POLICY "Users can view own profile" ON public.profiles TO authenticated;
ALTER POLICY "Admins can view all profiles" ON public.profiles TO authenticated;

-- Assign administrator roles through a trusted operator, not the signup trigger.
-- This does not change any existing role records.
DROP TRIGGER IF EXISTS on_auth_user_admin_role ON auth.users;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, display_name, mode)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'display_name', COALESCE(NEW.raw_user_meta_data ->> 'mode', 'pro'));

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');

  INSERT INTO public.leaderboard (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
