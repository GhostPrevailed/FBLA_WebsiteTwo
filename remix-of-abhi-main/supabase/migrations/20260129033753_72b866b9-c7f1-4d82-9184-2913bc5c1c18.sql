-- Drop the overly permissive policies that allow viewing all items
DROP POLICY IF EXISTS "Anyone can view all found items" ON public.found_items;
DROP POLICY IF EXISTS "Anyone can view all lost items" ON public.lost_items;