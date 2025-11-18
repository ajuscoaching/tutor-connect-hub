-- Update transaction_type enum to include new types
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'unlock_paid';
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'unlock_free';

-- Modify tutors table for new coin system
ALTER TABLE public.tutors
  DROP COLUMN IF EXISTS coins,
  DROP COLUMN IF EXISTS free_coins_granted_month,
  ADD COLUMN IF NOT EXISTS paid_coins integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS free_coins integer DEFAULT 20,
  ADD COLUMN IF NOT EXISTS free_coin_expiry_at timestamp with time zone DEFAULT (now() + interval '3 days'),
  ADD COLUMN IF NOT EXISTS free_coins_available_at timestamp with time zone DEFAULT NULL;

-- Update existing tutors to have the new coin structure
UPDATE public.tutors
SET 
  paid_coins = 0,
  free_coins = 20,
  free_coin_expiry_at = now() + interval '3 days',
  free_coins_available_at = NULL
WHERE paid_coins IS NULL;

-- Drop and recreate the unlock_contact function with new coin logic
DROP FUNCTION IF EXISTS public.unlock_contact(uuid, uuid);

CREATE OR REPLACE FUNCTION public.unlock_contact(
  p_tutor_id uuid,
  p_requirement_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_paid_coins integer;
  v_free_coins integer;
  v_tutor_approved boolean;
  v_tutor_phone_verified boolean;
  v_requirement_closed boolean;
  v_unlock_count integer;
  v_already_unlocked boolean;
  v_transaction_type transaction_type;
  v_before_paid integer;
  v_before_free integer;
BEGIN
  -- Check if tutor exists and get their details
  SELECT paid_coins, free_coins, is_approved, phone_verified_by_admin
  INTO v_paid_coins, v_free_coins, v_tutor_approved, v_tutor_phone_verified
  FROM public.tutors
  WHERE id = p_tutor_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tutor not found';
  END IF;

  -- Store before values for metadata
  v_before_paid := v_paid_coins;
  v_before_free := v_free_coins;

  -- Check if tutor is approved and phone verified
  IF NOT v_tutor_approved THEN
    RAISE EXCEPTION 'Tutor is not approved';
  END IF;

  IF NOT v_tutor_phone_verified THEN
    RAISE EXCEPTION 'Tutor phone is not verified';
  END IF;

  -- Check if tutor has enough coins (paid or free)
  IF v_paid_coins < 20 AND v_free_coins < 20 THEN
    RAISE EXCEPTION 'Insufficient coins';
  END IF;

  -- Check if requirement exists and is available
  SELECT closed, unlock_count
  INTO v_requirement_closed, v_unlock_count
  FROM public.student_requirements
  WHERE id = p_requirement_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Requirement not found';
  END IF;

  IF v_requirement_closed THEN
    RAISE EXCEPTION 'Requirement is closed';
  END IF;

  IF v_unlock_count >= 10 THEN
    RAISE EXCEPTION 'Requirement unlock limit reached';
  END IF;

  -- Check if tutor has already unlocked this requirement
  SELECT EXISTS(
    SELECT 1 FROM public.phone_unlocks
    WHERE tutor_id = p_tutor_id 
    AND requirement_id = p_requirement_id
    AND revoked = false
  ) INTO v_already_unlocked;

  IF v_already_unlocked THEN
    RAISE EXCEPTION 'Contact already unlocked';
  END IF;

  -- Deduct coins: paid coins first, then free coins
  IF v_paid_coins >= 20 THEN
    -- Use paid coins
    UPDATE public.tutors
    SET paid_coins = paid_coins - 20
    WHERE id = p_tutor_id;
    
    v_transaction_type := 'unlock_paid';
    v_paid_coins := v_paid_coins - 20;
  ELSE
    -- Use free coins and set renewal timer
    UPDATE public.tutors
    SET 
      free_coins = 0,
      free_coins_available_at = now() + interval '72 hours'
    WHERE id = p_tutor_id;
    
    v_transaction_type := 'unlock_free';
    v_free_coins := 0;
  END IF;

  -- Create unlock record
  INSERT INTO public.phone_unlocks (tutor_id, requirement_id, unlock_cost)
  VALUES (p_tutor_id, p_requirement_id, 20);

  -- Create coin transaction record with metadata
  INSERT INTO public.coin_transactions (
    tutor_id, 
    type, 
    coins_change, 
    reference_id,
    metadata
  )
  VALUES (
    p_tutor_id, 
    v_transaction_type, 
    -20, 
    p_requirement_id,
    jsonb_build_object(
      'before_paid', v_before_paid,
      'before_free', v_before_free,
      'after_paid', v_paid_coins,
      'after_free', v_free_coins
    )
  );

  -- Increment unlock count
  UPDATE public.student_requirements
  SET unlock_count = unlock_count + 1
  WHERE id = p_requirement_id;

  -- Close requirement if unlock limit reached
  UPDATE public.student_requirements
  SET closed = true, closed_reason = 'Unlock limit reached (10 tutors)'
  WHERE id = p_requirement_id AND unlock_count >= 10;

  RETURN true;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.unlock_contact(uuid, uuid) TO authenticated;

-- Add metadata column to coin_transactions if it doesn't exist
ALTER TABLE public.coin_transactions
  ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT NULL;