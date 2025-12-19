-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'editor', 'user');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);

-- Create calculator categories
CREATE TABLE public.calculator_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create calculators table
CREATE TABLE public.calculators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.calculator_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  config JSONB NOT NULL DEFAULT '{}',
  meta_title TEXT,
  meta_description TEXT,
  is_premium BOOLEAN DEFAULT FALSE,
  is_published BOOLEAN DEFAULT TRUE,
  usage_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create calculator analytics
CREATE TABLE public.calculator_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  calculator_id UUID REFERENCES public.calculators(id) ON DELETE CASCADE NOT NULL,
  session_id TEXT,
  ip_hash TEXT,
  inputs JSONB,
  result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create theme settings table
CREATE TABLE public.theme_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'default',
  is_active BOOLEAN DEFAULT FALSE,
  settings JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calculator_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calculators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calculator_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.theme_settings ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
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

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- User roles policies (only admins can manage)
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Categories - public read, admin write
CREATE POLICY "Anyone can view categories" ON public.calculator_categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can manage categories" ON public.calculator_categories FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Calculators - public read published, admin/editor full access
CREATE POLICY "Anyone can view published calculators" ON public.calculators FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY "Admins can manage calculators" ON public.calculators FOR ALL USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));

-- Analytics - public insert (anonymous tracking), admin read
CREATE POLICY "Anyone can insert analytics" ON public.calculator_analytics FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins can view analytics" ON public.calculator_analytics FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Theme settings - public read active, admin write
CREATE POLICY "Anyone can view active theme" ON public.theme_settings FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Admins can manage themes" ON public.theme_settings FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  
  -- First user becomes admin
  IF (SELECT COUNT(*) FROM public.user_roles) = 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin');
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_calculators_updated_at BEFORE UPDATE ON public.calculators FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_theme_settings_updated_at BEFORE UPDATE ON public.theme_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Create indexes
CREATE INDEX idx_calculators_category ON public.calculators(category_id);
CREATE INDEX idx_calculators_slug ON public.calculators(slug);
CREATE INDEX idx_calculators_published ON public.calculators(is_published);
CREATE INDEX idx_analytics_calculator ON public.calculator_analytics(calculator_id);
CREATE INDEX idx_analytics_created ON public.calculator_analytics(created_at);
CREATE INDEX idx_categories_slug ON public.calculator_categories(slug);

-- Insert default categories
INSERT INTO public.calculator_categories (name, slug, description, icon, display_order) VALUES
('Finance', 'finance', 'Financial calculators for loans, investments, and budgeting', 'DollarSign', 1),
('Health', 'health', 'Health and wellness calculators', 'Heart', 2),
('Fitness', 'fitness', 'Exercise and fitness calculators', 'Dumbbell', 3),
('Real Estate', 'real-estate', 'Property and mortgage calculators', 'Home', 4),
('Education', 'education', 'Academic and learning calculators', 'GraduationCap', 5),
('General', 'general', 'Everyday utility calculators', 'Calculator', 6);

-- Insert default theme
INSERT INTO public.theme_settings (name, is_active, settings) VALUES
('Default', true, '{"primaryColor": "hsl(222, 47%, 11%)", "accentColor": "hsl(217, 91%, 60%)", "borderRadius": "0.5rem"}');