-- Drop existing SELECT policies for found_items and lost_items
DROP POLICY IF EXISTS "Public can view approved/claimed items" ON public.found_items;
DROP POLICY IF EXISTS "Public can view approved/claimed lost items" ON public.lost_items;

-- Create new policies that allow viewing ALL items regardless of status
CREATE POLICY "Anyone can view all found items"
ON public.found_items
FOR SELECT
USING (true);

CREATE POLICY "Anyone can view all lost items"
ON public.lost_items
FOR SELECT
USING (true);