
-- Create enum types for item types and user roles
CREATE TYPE item_type AS ENUM ('Command', 'Config', 'Link', 'Credential', 'Note', 'Image');
CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');

-- Create categories table
CREATE TABLE public.categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create profiles table for additional user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role user_role DEFAULT 'USER',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create items table
CREATE TABLE public.items (
  id SERIAL PRIMARY KEY,
  type item_type NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  favorite BOOLEAN DEFAULT FALSE,
  important BOOLEAN DEFAULT FALSE,
  secure BOOLEAN DEFAULT FALSE,
  category_id INTEGER REFERENCES public.categories(id) ON DELETE SET NULL,
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create item versions table for version history
CREATE TABLE public.item_versions (
  id SERIAL PRIMARY KEY,
  item_id INTEGER REFERENCES public.items(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Enable Row Level Security
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_versions ENABLE ROW LEVEL SECURITY;

-- Create policies for categories (public read, admin write)
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Only admins can manage categories" ON public.categories 
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'ADMIN'
    )
  );

-- Create policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles 
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles 
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'ADMIN'
    )
  );

-- Create policies for items
CREATE POLICY "Users can view all non-secure items" ON public.items 
  FOR SELECT USING (secure = FALSE OR owner_id = auth.uid());
CREATE POLICY "Users can view their own items" ON public.items 
  FOR SELECT USING (owner_id = auth.uid());
CREATE POLICY "Users can create their own items" ON public.items 
  FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Users can update their own items" ON public.items 
  FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "Users can delete their own items" ON public.items 
  FOR DELETE USING (owner_id = auth.uid());

-- Create policies for item versions
CREATE POLICY "Users can view versions of accessible items" ON public.item_versions 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.items 
      WHERE items.id = item_versions.item_id 
      AND (items.secure = FALSE OR items.owner_id = auth.uid())
    )
  );
CREATE POLICY "Users can create versions for their items" ON public.item_versions 
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.items 
      WHERE items.id = item_versions.item_id AND items.owner_id = auth.uid()
    )
  );

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'USER');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert default categories
INSERT INTO public.categories (name) VALUES 
  ('DevOps'),
  ('Frontend'),
  ('Backend'),
  ('Database'),
  ('Security'),
  ('Tools');

-- Create function to get category item counts
CREATE OR REPLACE FUNCTION get_category_with_counts()
RETURNS TABLE (
  id INTEGER,
  name TEXT,
  item_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    COUNT(i.id) as item_count
  FROM public.categories c
  LEFT JOIN public.items i ON c.id = i.category_id
  GROUP BY c.id, c.name
  ORDER BY c.name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_items_updated_at
  BEFORE UPDATE ON public.items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
