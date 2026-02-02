-- Drop existing restrictive SELECT policies
DROP POLICY IF EXISTS "Anyone can view approved items" ON public.found_items;
DROP POLICY IF EXISTS "Anyone can view approved lost items" ON public.lost_items;

-- Create new policies that allow viewing all items (not just approved)
CREATE POLICY "Anyone can view found items" 
ON public.found_items 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can view lost items" 
ON public.lost_items 
FOR SELECT 
USING (true);