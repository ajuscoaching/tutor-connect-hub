-- Admin RPC Functions for secure admin operations

-- 1. Admin approve tutor function
CREATE OR REPLACE FUNCTION public.admin_approve_tutor(
  p_tutor_id uuid,
  p_phone_verified boolean,
  p_set_approved boolean,
  p_admin_reason text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid;
BEGIN
  -- Get admin user ID
  v_admin_id := auth.uid();
  
  -- Check if caller is admin
  IF NOT has_role(v_admin_id, 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Check if tutor exists
  IF NOT EXISTS (SELECT 1 FROM public.tutors WHERE id = p_tutor_id) THEN
    RAISE EXCEPTION 'Tutor not found';
  END IF;

  -- Update tutor
  UPDATE public.tutors
  SET 
    is_approved = p_set_approved,
    phone_verified_by_admin = p_phone_verified,
    updated_at = now()
  WHERE id = p_tutor_id;

  -- Log admin action
  INSERT INTO public.admin_actions (
    admin_id,
    action_type,
    metadata
  ) VALUES (
    v_admin_id,
    'approve_tutor',
    jsonb_build_object(
      'tutor_id', p_tutor_id,
      'is_approved', p_set_approved,
      'phone_verified', p_phone_verified,
      'reason', p_admin_reason
    )
  );

  RETURN true;
END;
$$;

-- 2. Admin grant coins function
CREATE OR REPLACE FUNCTION public.admin_grant_coins(
  p_tutor_id uuid,
  p_paid_coins integer DEFAULT 0,
  p_free_coins integer DEFAULT 0,
  p_reason text DEFAULT 'Manual grant by admin'
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid;
  v_before_paid integer;
  v_before_free integer;
BEGIN
  -- Get admin user ID
  v_admin_id := auth.uid();
  
  -- Check if caller is admin
  IF NOT has_role(v_admin_id, 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Validate amounts
  IF p_paid_coins < 0 OR p_free_coins < 0 THEN
    RAISE EXCEPTION 'Coin amounts cannot be negative';
  END IF;

  -- Get current balances
  SELECT paid_coins, free_coins
  INTO v_before_paid, v_before_free
  FROM public.tutors
  WHERE id = p_tutor_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tutor not found';
  END IF;

  -- Update balances
  UPDATE public.tutors
  SET 
    paid_coins = paid_coins + p_paid_coins,
    free_coins = LEAST(free_coins + p_free_coins, 20), -- free coins capped at 20
    updated_at = now()
  WHERE id = p_tutor_id;

  -- Create transaction records
  IF p_paid_coins > 0 THEN
    INSERT INTO public.coin_transactions (
      tutor_id,
      type,
      coins_change,
      reference_id,
      metadata
    ) VALUES (
      p_tutor_id,
      'admin_grant_paid',
      p_paid_coins,
      NULL,
      jsonb_build_object(
        'before_paid', v_before_paid,
        'after_paid', v_before_paid + p_paid_coins,
        'reason', p_reason,
        'granted_by_admin', v_admin_id
      )
    );
  END IF;

  IF p_free_coins > 0 THEN
    INSERT INTO public.coin_transactions (
      tutor_id,
      type,
      coins_change,
      reference_id,
      metadata
    ) VALUES (
      p_tutor_id,
      'admin_grant_free',
      p_free_coins,
      NULL,
      jsonb_build_object(
        'before_free', v_before_free,
        'after_free', LEAST(v_before_free + p_free_coins, 20),
        'reason', p_reason,
        'granted_by_admin', v_admin_id
      )
    );
  END IF;

  -- Log admin action
  INSERT INTO public.admin_actions (
    admin_id,
    action_type,
    metadata
  ) VALUES (
    v_admin_id,
    'grant_coins',
    jsonb_build_object(
      'tutor_id', p_tutor_id,
      'paid_coins_granted', p_paid_coins,
      'free_coins_granted', p_free_coins,
      'reason', p_reason,
      'before_paid', v_before_paid,
      'before_free', v_before_free
    )
  );

  RETURN true;
END;
$$;

-- 3. Admin revoke unlock function
CREATE OR REPLACE FUNCTION public.admin_revoke_unlock(
  p_unlock_id uuid,
  p_revoke_reason text,
  p_refund boolean DEFAULT false
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid;
  v_tutor_id uuid;
  v_unlock_cost integer;
  v_transaction_type transaction_type;
BEGIN
  -- Get admin user ID
  v_admin_id := auth.uid();
  
  -- Check if caller is admin
  IF NOT has_role(v_admin_id, 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Get unlock details
  SELECT tutor_id, unlock_cost
  INTO v_tutor_id, v_unlock_cost
  FROM public.phone_unlocks
  WHERE id = p_unlock_id AND revoked = false
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unlock not found or already revoked';
  END IF;

  -- Revoke the unlock
  UPDATE public.phone_unlocks
  SET 
    revoked = true,
    revoked_by_admin_id = v_admin_id
  WHERE id = p_unlock_id;

  -- Refund coins if requested
  IF p_refund THEN
    -- Refund to paid coins first
    UPDATE public.tutors
    SET 
      paid_coins = paid_coins + v_unlock_cost,
      updated_at = now()
    WHERE id = v_tutor_id;

    v_transaction_type := 'refund_paid';

    -- Create refund transaction
    INSERT INTO public.coin_transactions (
      tutor_id,
      type,
      coins_change,
      reference_id,
      metadata
    ) VALUES (
      v_tutor_id,
      v_transaction_type,
      v_unlock_cost,
      p_unlock_id,
      jsonb_build_object(
        'reason', 'Admin revoked unlock',
        'revoke_reason', p_revoke_reason,
        'revoked_by_admin', v_admin_id
      )
    );
  END IF;

  -- Log admin action
  INSERT INTO public.admin_actions (
    admin_id,
    action_type,
    metadata
  ) VALUES (
    v_admin_id,
    'revoke_unlock',
    jsonb_build_object(
      'unlock_id', p_unlock_id,
      'tutor_id', v_tutor_id,
      'refunded', p_refund,
      'refund_amount', CASE WHEN p_refund THEN v_unlock_cost ELSE 0 END,
      'reason', p_revoke_reason
    )
  );

  RETURN true;
END;
$$;

-- 4. Admin force reveal contact function
CREATE OR REPLACE FUNCTION public.admin_force_reveal(
  p_requirement_id uuid,
  p_tutor_id uuid,
  p_cost_source text DEFAULT 'none'
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid;
  v_unlock_cost integer := 20;
BEGIN
  -- Get admin user ID
  v_admin_id := auth.uid();
  
  -- Check if caller is admin
  IF NOT has_role(v_admin_id, 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Check if already unlocked
  IF EXISTS (
    SELECT 1 FROM public.phone_unlocks
    WHERE tutor_id = p_tutor_id 
      AND requirement_id = p_requirement_id
      AND revoked = false
  ) THEN
    RAISE EXCEPTION 'Contact already unlocked for this tutor';
  END IF;

  -- Create unlock record
  INSERT INTO public.phone_unlocks (
    tutor_id,
    requirement_id,
    unlock_cost
  ) VALUES (
    p_tutor_id,
    p_requirement_id,
    CASE WHEN p_cost_source = 'none' THEN 0 ELSE v_unlock_cost END
  );

  -- Deduct coins if requested
  IF p_cost_source = 'paid' THEN
    UPDATE public.tutors
    SET paid_coins = paid_coins - v_unlock_cost
    WHERE id = p_tutor_id;

    INSERT INTO public.coin_transactions (
      tutor_id,
      type,
      coins_change,
      reference_id,
      metadata
    ) VALUES (
      p_tutor_id,
      'unlock_paid',
      -v_unlock_cost,
      p_requirement_id,
      jsonb_build_object('admin_forced', true, 'admin_id', v_admin_id)
    );
  ELSIF p_cost_source = 'free' THEN
    UPDATE public.tutors
    SET free_coins = 0, free_coins_available_at = now() + interval '72 hours'
    WHERE id = p_tutor_id;

    INSERT INTO public.coin_transactions (
      tutor_id,
      type,
      coins_change,
      reference_id,
      metadata
    ) VALUES (
      p_tutor_id,
      'unlock_free',
      -v_unlock_cost,
      p_requirement_id,
      jsonb_build_object('admin_forced', true, 'admin_id', v_admin_id)
    );
  END IF;

  -- Log admin action
  INSERT INTO public.admin_actions (
    admin_id,
    action_type,
    metadata
  ) VALUES (
    v_admin_id,
    'force_reveal_contact',
    jsonb_build_object(
      'tutor_id', p_tutor_id,
      'requirement_id', p_requirement_id,
      'cost_source', p_cost_source
    )
  );

  -- Increment unlock count
  UPDATE public.student_requirements
  SET unlock_count = unlock_count + 1
  WHERE id = p_requirement_id;

  RETURN true;
END;
$$;

-- 5. Admin update requirement status
CREATE OR REPLACE FUNCTION public.admin_update_requirement(
  p_requirement_id uuid,
  p_approved boolean DEFAULT NULL,
  p_closed boolean DEFAULT NULL,
  p_closed_reason text DEFAULT NULL,
  p_reason text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id uuid;
BEGIN
  -- Get admin user ID
  v_admin_id := auth.uid();
  
  -- Check if caller is admin
  IF NOT has_role(v_admin_id, 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Update requirement
  UPDATE public.student_requirements
  SET 
    approved = COALESCE(p_approved, approved),
    closed = COALESCE(p_closed, closed),
    closed_reason = COALESCE(p_closed_reason, closed_reason),
    updated_at = now()
  WHERE id = p_requirement_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Requirement not found';
  END IF;

  -- Log admin action
  INSERT INTO public.admin_actions (
    admin_id,
    action_type,
    metadata
  ) VALUES (
    v_admin_id,
    'update_requirement',
    jsonb_build_object(
      'requirement_id', p_requirement_id,
      'approved', p_approved,
      'closed', p_closed,
      'closed_reason', p_closed_reason,
      'reason', p_reason
    )
  );

  RETURN true;
END;
$$;