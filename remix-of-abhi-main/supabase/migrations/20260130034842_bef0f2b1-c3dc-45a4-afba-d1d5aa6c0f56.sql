-- Allow bootstrapping the very first admin account safely

-- Function: true only when there is no admin yet
CREATE OR REPLACE FUNCTION public.no_admins_exist()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE role = 'admin'
  );
$$;

-- Policy: any authenticated user can insert *their own* admin role only if no admins exist yet
DROP POLICY IF EXISTS "Bootstrap first admin" ON public.user_roles;
CREATE POLICY "Bootstrap first admin"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  public.no_admins_exist()
  AND role = 'admin'
  AND auth.uid() = user_id
);
