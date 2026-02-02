-- Create enum for roles
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read their own roles
CREATE POLICY "Users can read own roles" 
ON public.user_roles 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

-- Create security definer function to check roles (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(auth.uid(), 'admin')
$$;

-- Drop existing policies on found_items
DROP POLICY IF EXISTS "Anyone can view found items" ON public.found_items;

-- Create new policies: public sees approved/claimed, admins see all
CREATE POLICY "Public can view approved found items" 
ON public.found_items 
FOR SELECT 
USING (
  status IN ('approved', 'claimed') 
  OR public.is_admin()
);

-- Allow admins to update found items (for approval)
CREATE POLICY "Admins can update found items" 
ON public.found_items 
FOR UPDATE 
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Drop existing policies on lost_items
DROP POLICY IF EXISTS "Anyone can view lost items" ON public.lost_items;

-- Create new policies for lost_items
CREATE POLICY "Public can view approved lost items" 
ON public.lost_items 
FOR SELECT 
USING (
  status IN ('approved', 'claimed') 
  OR public.is_admin()
);

-- Allow admins to update lost items (for approval)
CREATE POLICY "Admins can update lost items" 
ON public.lost_items 
FOR UPDATE 
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Allow admins to read all claims
CREATE POLICY "Admins can view all claims" 
ON public.claims 
FOR SELECT 
TO authenticated
USING (public.is_admin());

-- Allow admins to update claims
CREATE POLICY "Admins can update claims" 
ON public.claims 
FOR UPDATE 
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());