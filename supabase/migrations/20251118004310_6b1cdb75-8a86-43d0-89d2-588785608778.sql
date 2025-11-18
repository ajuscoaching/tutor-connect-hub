-- Update handle_new_tutor trigger to set new coin fields
CREATE OR REPLACE FUNCTION public.handle_new_tutor()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.tutors (
    id, 
    name, 
    email, 
    email_verified,
    paid_coins,
    free_coins,
    free_coin_expiry_at,
    free_coins_available_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    NEW.email_confirmed_at IS NOT NULL,
    0,
    20,
    now() + interval '3 days',
    NULL
  );
  RETURN NEW;
END;
$$;