CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT CASE
    WHEN auth.role() = 'service_role'
      OR (auth.uid() IS NOT NULL AND (
        _user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.user_roles caller_role
          WHERE caller_role.user_id = auth.uid() AND caller_role.role = 'admin'::public.app_role
        )
      ))
    THEN EXISTS (
      SELECT 1 FROM public.user_roles target_role
      WHERE target_role.user_id = _user_id AND target_role.role = _role
    )
    ELSE false
  END
$function$;

DO $test$
DECLARE
  saved_claims text := current_setting('request.jwt.claims', true);
  saved_sub text := current_setting('request.jwt.claim.sub', true);
  saved_role text := current_setting('request.jwt.claim.role', true);
  admin_id uuid;
  outsider_id uuid := '00000000-0000-4000-8000-000000000001';
  membership record;
BEGIN
  SELECT user_id INTO admin_id FROM public.user_roles WHERE role = 'admin' LIMIT 1;
  IF admin_id IS NULL THEN RAISE EXCEPTION 'Regression test requires an existing administrator'; END IF;
  WHILE EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = outsider_id) LOOP
    outsider_id := gen_random_uuid();
  END LOOP;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claim.role', '', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', outsider_id, 'role', 'authenticated')::text, true);
  IF public.has_role(admin_id, 'admin') IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'A non-administrator can discover another account role';
  END IF;
  FOR membership IN SELECT user_id, role FROM public.user_roles LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('sub', membership.user_id, 'role', 'authenticated')::text, true);
    IF public.has_role(membership.user_id, membership.role) IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Own role checks must remain available';
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', admin_id, 'role', 'authenticated')::text, true);
    IF public.has_role(membership.user_id, membership.role) IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Verified administrators must retain role access';
    END IF;
  END LOOP;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  IF public.has_role(admin_id, 'admin') IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Anonymous callers must not discover roles';
  END IF;
  PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
  IF public.has_role(admin_id, 'admin') IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Trusted server access must remain available';
  END IF;
  PERFORM set_config('request.jwt.claims', coalesce(saved_claims, ''), true);
  PERFORM set_config('request.jwt.claim.sub', coalesce(saved_sub, ''), true);
  PERFORM set_config('request.jwt.claim.role', coalesce(saved_role, ''), true);
END;
$test$;