-- Create the atomic unlock_contact function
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
  v_tutor_coins integer;
  v_tutor_approved boolean;
  v_tutor_phone_verified boolean;
  v_requirement_closed boolean;
  v_unlock_count integer;
  v_already_unlocked boolean;
BEGIN
  -- Check if tutor exists and get their details
  SELECT coins, is_approved, phone_verified_by_admin
  INTO v_tutor_coins, v_tutor_approved, v_tutor_phone_verified
  FROM public.tutors
  WHERE id = p_tutor_id
  FOR UPDATE; -- Lock the row to prevent race conditions

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tutor not found';
  END IF;

  -- Check if tutor is approved and phone verified
  IF NOT v_tutor_approved THEN
    RAISE EXCEPTION 'Tutor is not approved';
  END IF;

  IF NOT v_tutor_phone_verified THEN
    RAISE EXCEPTION 'Tutor phone is not verified';
  END IF;

  -- Check if tutor has enough coins
  IF v_tutor_coins < 20 THEN
    RAISE EXCEPTION 'Insufficient coins';
  END IF;

  -- Check if requirement exists and is available
  SELECT closed, unlock_count
  INTO v_requirement_closed, v_unlock_count
  FROM public.student_requirements
  WHERE id = p_requirement_id
  FOR UPDATE; -- Lock the row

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

  -- Deduct coins from tutor
  UPDATE public.tutors
  SET coins = coins - 20
  WHERE id = p_tutor_id;

  -- Create unlock record
  INSERT INTO public.phone_unlocks (tutor_id, requirement_id, unlock_cost)
  VALUES (p_tutor_id, p_requirement_id, 20);

  -- Create coin transaction record
  INSERT INTO public.coin_transactions (tutor_id, type, coins_change, reference_id)
  VALUES (p_tutor_id, 'unlock', -20, p_requirement_id);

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

-- Update RLS policy for student_requirements to allow tutors to see contact info after unlock
CREATE POLICY "Tutors can view contact info after unlock"
ON public.student_requirements
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.phone_unlocks
    WHERE phone_unlocks.requirement_id = student_requirements.id
    AND phone_unlocks.tutor_id = auth.uid()
    AND phone_unlocks.revoked = false
  )
);