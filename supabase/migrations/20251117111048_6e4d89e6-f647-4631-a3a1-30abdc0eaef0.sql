-- Create enum for role types
CREATE TYPE public.app_role AS ENUM ('admin', 'tutor');

-- Create enum for transaction types
CREATE TYPE public.transaction_type AS ENUM ('purchase', 'unlock', 'admin_adjust', 'refund', 'monthly_reset');

-- Create enum for payment status
CREATE TYPE public.payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');

-- Tutors table
CREATE TABLE public.tutors (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  email_verified BOOLEAN DEFAULT FALSE,
  phone TEXT NOT NULL,
  phone_verified_by_admin BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT FALSE,
  subjects TEXT[] DEFAULT '{}',
  classes TEXT[] DEFAULT '{}',
  experience TEXT,
  hourly_rate NUMERIC(10,2),
  photo_url TEXT,
  bio TEXT,
  coins INTEGER DEFAULT 0,
  free_coins_granted_month TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Student requirements table
CREATE TABLE public.student_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL,
  class TEXT NOT NULL,
  description TEXT NOT NULL,
  preferred_time TEXT,
  hourly_rate NUMERIC(10,2) NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  approved BOOLEAN DEFAULT FALSE,
  closed BOOLEAN DEFAULT FALSE,
  unlock_count INTEGER DEFAULT 0,
  closed_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Coin transactions table
CREATE TABLE public.coin_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id UUID REFERENCES public.tutors(id) ON DELETE CASCADE NOT NULL,
  type transaction_type NOT NULL,
  amount NUMERIC(10,2),
  coins_change INTEGER NOT NULL,
  reference_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Phone unlocks table
CREATE TABLE public.phone_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id UUID REFERENCES public.tutors(id) ON DELETE CASCADE NOT NULL,
  requirement_id UUID REFERENCES public.student_requirements(id) ON DELETE CASCADE NOT NULL,
  unlock_cost INTEGER NOT NULL DEFAULT 20,
  revoked BOOLEAN DEFAULT FALSE,
  revoked_by_admin_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tutor_id, requirement_id)
);

-- Payment logs table
CREATE TABLE public.payment_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id UUID REFERENCES public.tutors(id) ON DELETE CASCADE NOT NULL,
  razorpay_payment_id TEXT,
  amount NUMERIC(10,2) NOT NULL,
  coins_purchased INTEGER NOT NULL,
  status payment_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin actions table
CREATE TABLE public.admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User roles table for admin management
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- Enable RLS on all tables
ALTER TABLE public.tutors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.phone_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS Policies for tutors table
CREATE POLICY "Tutors can view their own profile"
  ON public.tutors FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Tutors can update their own profile"
  ON public.tutors FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all tutors"
  ON public.tutors FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all tutors"
  ON public.tutors FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for student_requirements
CREATE POLICY "Approved tutors can view approved requirements"
  ON public.student_requirements FOR SELECT
  USING (
    approved = TRUE 
    AND EXISTS (
      SELECT 1 FROM public.tutors 
      WHERE id = auth.uid() 
      AND is_approved = TRUE 
      AND phone_verified_by_admin = TRUE
    )
  );

CREATE POLICY "Admins can view all requirements"
  ON public.student_requirements FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert requirements"
  ON public.student_requirements FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all requirements"
  ON public.student_requirements FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for coin_transactions
CREATE POLICY "Tutors can view their own transactions"
  ON public.coin_transactions FOR SELECT
  USING (auth.uid() = tutor_id);

CREATE POLICY "Admins can view all transactions"
  ON public.coin_transactions FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for phone_unlocks
CREATE POLICY "Tutors can view their own unlocks"
  ON public.phone_unlocks FOR SELECT
  USING (auth.uid() = tutor_id);

CREATE POLICY "Admins can view all unlocks"
  ON public.phone_unlocks FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update unlocks"
  ON public.phone_unlocks FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for payment_logs
CREATE POLICY "Tutors can view their own payments"
  ON public.payment_logs FOR SELECT
  USING (auth.uid() = tutor_id);

CREATE POLICY "Admins can view all payments"
  ON public.payment_logs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for admin_actions
CREATE POLICY "Admins can view all actions"
  ON public.admin_actions FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert actions"
  ON public.admin_actions FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_tutors_updated_at
  BEFORE UPDATE ON public.tutors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_student_requirements_updated_at
  BEFORE UPDATE ON public.student_requirements
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to create tutor profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_tutor()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.tutors (id, name, email, email_verified)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    NEW.email_confirmed_at IS NOT NULL
  );
  RETURN NEW;
END;
$$;

-- Trigger for new tutor signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_tutor();