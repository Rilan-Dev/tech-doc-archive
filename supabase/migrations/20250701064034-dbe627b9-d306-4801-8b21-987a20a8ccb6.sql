
-- First, let's drop the problematic policies that are causing infinite recursion
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create a security definer function to get the current user's role safely
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- Create new policies that don't cause recursion
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id);

-- Fix the categories policies to allow authenticated users to read categories
DROP POLICY IF EXISTS "Anyone can view categories" ON public.categories;
DROP POLICY IF EXISTS "Only admins can manage categories" ON public.categories;

CREATE POLICY "Authenticated users can view categories" 
ON public.categories 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Admins can manage categories" 
ON public.categories 
FOR ALL 
TO authenticated
USING (public.get_current_user_role() = 'ADMIN');

-- Fix the items policies to ensure they work properly
DROP POLICY IF EXISTS "Users can view all non-secure items" ON public.items;
DROP POLICY IF EXISTS "Users can view their own items" ON public.items;
DROP POLICY IF EXISTS "Users can create their own items" ON public.items;
DROP POLICY IF EXISTS "Users can update their own items" ON public.items;
DROP POLICY IF EXISTS "Users can delete their own items" ON public.items;

-- Create simplified items policies
CREATE POLICY "Users can view accessible items" 
ON public.items 
FOR SELECT 
TO authenticated
USING (owner_id = auth.uid() OR secure = false);

CREATE POLICY "Users can create their own items" 
ON public.items 
FOR INSERT 
TO authenticated
WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update their own items" 
ON public.items 
FOR UPDATE 
TO authenticated
USING (owner_id = auth.uid());

CREATE POLICY "Users can delete their own items" 
ON public.items 
FOR DELETE 
TO authenticated
USING (owner_id = auth.uid());
