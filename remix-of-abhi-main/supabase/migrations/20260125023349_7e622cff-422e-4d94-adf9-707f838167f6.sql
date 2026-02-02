-- Create enum for item status
CREATE TYPE public.item_status AS ENUM ('pending', 'approved', 'claimed', 'expired');

-- Create categories table
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default categories
INSERT INTO public.categories (name, icon) VALUES
  ('Electronics', 'smartphone'),
  ('Clothing', 'shirt'),
  ('Books & Supplies', 'book'),
  ('Keys & IDs', 'key'),
  ('Bags & Wallets', 'briefcase'),
  ('Sports Equipment', 'dumbbell'),
  ('Jewelry & Accessories', 'watch'),
  ('Other', 'package');

-- Create found_items table
CREATE TABLE public.found_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES public.categories(id),
  location_found TEXT NOT NULL,
  date_found DATE NOT NULL DEFAULT CURRENT_DATE,
  image_url TEXT,
  status public.item_status NOT NULL DEFAULT 'pending',
  reporter_name TEXT NOT NULL,
  reporter_email TEXT NOT NULL,
  reporter_phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create claims table
CREATE TABLE public.claims (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id UUID REFERENCES public.found_items(id) ON DELETE CASCADE NOT NULL,
  claimant_name TEXT NOT NULL,
  claimant_email TEXT NOT NULL,
  claimant_phone TEXT,
  description TEXT NOT NULL,
  proof_of_ownership TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.found_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

-- Categories are public read
CREATE POLICY "Anyone can view categories" ON public.categories
  FOR SELECT USING (true);

-- Found items - anyone can view approved items, anyone can insert
CREATE POLICY "Anyone can view approved items" ON public.found_items
  FOR SELECT USING (status = 'approved' OR status = 'claimed');

CREATE POLICY "Anyone can submit found items" ON public.found_items
  FOR INSERT WITH CHECK (true);

-- Claims - anyone can submit claims
CREATE POLICY "Anyone can submit claims" ON public.claims
  FOR INSERT WITH CHECK (true);

-- Create storage bucket for item images
INSERT INTO storage.buckets (id, name, public) VALUES ('item-images', 'item-images', true);

-- Storage policies for item images
CREATE POLICY "Anyone can upload item images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'item-images');

CREATE POLICY "Anyone can view item images" ON storage.objects
  FOR SELECT USING (bucket_id = 'item-images');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for timestamp updates
CREATE TRIGGER update_found_items_updated_at
  BEFORE UPDATE ON public.found_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_claims_updated_at
  BEFORE UPDATE ON public.claims
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();