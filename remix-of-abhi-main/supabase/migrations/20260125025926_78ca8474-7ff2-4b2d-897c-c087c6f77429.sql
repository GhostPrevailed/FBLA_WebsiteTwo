-- Create lost_items table mirroring found_items structure
CREATE TABLE public.lost_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES public.categories(id),
  location_lost TEXT NOT NULL,
  date_lost DATE NOT NULL DEFAULT CURRENT_DATE,
  image_url TEXT,
  status public.item_status NOT NULL DEFAULT 'pending',
  reporter_name TEXT NOT NULL,
  reporter_email TEXT NOT NULL,
  reporter_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.lost_items ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Anyone can submit lost items"
  ON public.lost_items
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view approved lost items"
  ON public.lost_items
  FOR SELECT
  USING ((status = 'approved'::item_status) OR (status = 'claimed'::item_status));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_lost_items_updated_at
  BEFORE UPDATE ON public.lost_items
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();