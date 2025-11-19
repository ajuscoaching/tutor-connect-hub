# Admin Panel Setup Guide

## Overview

The Admin Panel provides comprehensive management capabilities for the tutor-student marketplace, including:

- **Dashboard**: Overview of system stats and recent activities
- **Tutors Management**: Approve, verify, and manage tutor accounts
- **Requirements Management**: Manage student requirement posts
- **Payments**: View and process payment transactions and refunds
- **Coin Settings**: Configure coin system parameters and packages
- **Unlocks Audit**: Review and revoke unlock transactions
- **Settings & Logs**: System logs and manual operations

## Access Control

### Creating Admin Users

Admins must be added to the `user_roles` table with the `admin` role. To create an admin user:

1. First, the user must sign up as a tutor through the normal registration flow
2. Then, run this SQL in Supabase SQL Editor:

```sql
-- Replace 'admin@example.com' with the actual admin email
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'admin@example.com'
ON CONFLICT DO NOTHING;
```

### Admin Routes

All admin routes are protected and accessible at `/admin/*`:

- `/admin/dashboard` - Main dashboard
- `/admin/tutors` - Tutor management
- `/admin/requirements` - Requirements management
- `/admin/payments` - Payment logs and refunds
- `/admin/coins-settings` - Coin system configuration
- `/admin/unlocks` - Unlock audit and revocation
- `/admin/settings` - System logs and manual operations

## Features

### 1. Tutor Management (`/admin/tutors`)

**Actions:**
- **Approve Tutor**: Set `is_approved` and `phone_verified_by_admin` flags
- **Grant Coins**: Manually add paid or free coins to a tutor's account
- **View Transactions**: See all coin transactions for a tutor
- **Search & Filter**: Find tutors by name, email, or phone

**RPC Functions Used:**
- `admin_approve_tutor(tutor_id, phone_verified, set_approved, reason)`
- `admin_grant_coins(tutor_id, paid_coins, free_coins, reason)`

### 2. Requirements Management (`/admin/requirements`)

**Actions:**
- **Approve/Reject**: Control which student posts are visible to tutors
- **Close/Reopen**: Manually close or reopen requirements
- **View Details**: See full requirement information

**RPC Functions Used:**
- `admin_update_requirement(requirement_id, approved, closed, closed_reason, reason)`

### 3. Payments Management (`/admin/payments`)

**Features:**
- View all payment transactions
- Filter by status (paid, pending, failed)
- View total revenue and coins sold
- Initiate refunds (requires Razorpay integration)
- Direct link to Razorpay Dashboard

**Note:** Refund functionality requires implementing the Razorpay refund API in an Edge Function.

### 4. Coin Settings (`/admin/coins-settings`)

**Configurable Parameters:**
- Default free coins on registration (default: 20)
- Free coins expiry days (default: 3)
- Renewal hours after use (default: 72)
- Coins per unlock (default: 20)
- Auto-approve student posts toggle

**Coin Packages:**
- Define multiple coin packages with prices
- Used for Razorpay payment integration

### 5. Unlocks Audit (`/admin/unlocks`)

**Actions:**
- View all unlock transactions
- See tutor and student details
- Revoke unlocks with optional refund
- Filter by status (active/revoked)

**RPC Functions Used:**
- `admin_revoke_unlock(unlock_id, revoke_reason, refund)`

### 6. Settings & Logs (`/admin/settings`)

**Features:**
- View all admin actions audit log
- Manual cron job trigger for free coin renewals
- System information display

**Manual Operations:**
- Run free coin renewal job (normally runs daily at 12:00 AM IST)

## Security Features

### Row Level Security (RLS)

All admin RPC functions enforce admin-only access:

```sql
-- Example pattern used in all admin functions
IF NOT has_role(v_admin_id, 'admin'::app_role) THEN
  RAISE EXCEPTION 'Unauthorized: Admin access required';
END IF;
```

### Audit Logging

Every admin action is automatically logged to the `admin_actions` table with:
- `admin_id`: UUID of the admin who performed the action
- `action_type`: Type of action (e.g., 'approve_tutor', 'grant_coins')
- `metadata`: JSON object with action details
- `created_at`: Timestamp

### Transaction Safety

Critical operations use database transactions and `FOR UPDATE` locks to prevent race conditions:
- Coin grants are atomic
- Unlock revocations with refunds are atomic
- Balance checks prevent negative coins

## Database Functions

### Admin RPC Functions

1. **admin_approve_tutor**
   - Updates tutor approval and verification status
   - Logs action to admin_actions

2. **admin_grant_coins**
   - Adds paid or free coins to tutor account
   - Creates coin_transactions records
   - Free coins are capped at 20
   - Logs action with before/after balances

3. **admin_revoke_unlock**
   - Marks unlock as revoked
   - Optionally refunds coins to tutor
   - Creates refund transaction if applicable
   - Logs action with details

4. **admin_force_reveal**
   - Creates unlock record without normal validation
   - Can specify cost source (paid/free/none)
   - Updates unlock count
   - Logs action

5. **admin_update_requirement**
   - Updates requirement approval/closed status
   - Allows custom closed reason
   - Logs action

## Environment Variables

No additional environment variables are required for the Admin Panel. However, for Razorpay refunds, you'll need:

```env
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

## Testing Admin Features

### Local Testing Steps

1. **Create Admin User:**
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   SELECT id, 'admin'::app_role
   FROM auth.users
   WHERE email = 'your-test-admin@example.com';
   ```

2. **Access Admin Panel:**
   - Log in with the admin email
   - Navigate to `/admin/dashboard`
   - Verify you can see all admin sections

3. **Test Tutor Approval:**
   - Go to `/admin/tutors`
   - Select a pending tutor
   - Test approval workflow

4. **Test Coin Grants:**
   - Grant paid coins to a tutor
   - Verify balance updates in tutor dashboard
   - Check coin_transactions table

5. **Test Unlock Revocation:**
   - Create a test unlock
   - Revoke it with refund
   - Verify coins are refunded

## Scheduled Jobs

### Free Coin Renewal Cron

**Schedule:** Daily at 12:00 AM IST (18:30 UTC)

**Function:** `renew-free-coins` Edge Function

**Logic:**
- Renews free coins for tutors after 72-hour wait period
- Renews expired unused free coins
- Logs results to admin_actions

**Manual Trigger:**
Available in `/admin/settings` - "Run Free Coin Renewal Job" button

## Razorpay Integration (Future)

To implement full refund functionality:

1. **Create Edge Function:**
   ```typescript
   // supabase/functions/razorpay-refund/index.ts
   import Razorpay from 'razorpay';
   
   const razorpay = new Razorpay({
     key_id: Deno.env.get('RAZORPAY_KEY_ID'),
     key_secret: Deno.env.get('RAZORPAY_KEY_SECRET'),
   });
   
   // Handle refund logic
   ```

2. **Update AdminPayments.tsx:**
   - Replace placeholder refund logic
   - Call the razorpay-refund edge function
   - Handle success/error responses

3. **Update payment_logs:**
   - Add `refunded` boolean field
   - Add `refund_id` text field
   - Track refund status

## Troubleshooting

### "Unauthorized: Admin access required" Error

**Cause:** User doesn't have admin role in `user_roles` table

**Solution:**
```sql
-- Verify user has admin role
SELECT * FROM user_roles WHERE user_id = 'user-uuid' AND role = 'admin';

-- Add if missing
INSERT INTO user_roles (user_id, role) VALUES ('user-uuid', 'admin'::app_role);
```

### Admin actions not showing in logs

**Cause:** RPC functions may not be logging properly

**Solution:**
- Check admin_actions table directly in Supabase
- Verify RPC functions are using correct admin_id
- Check for database errors in logs

### Coin grants not working

**Cause:** Validation errors or RLS policies

**Solution:**
- Check that amounts are positive
- Verify tutor exists
- Check Supabase logs for specific errors

## Best Practices

1. **Always provide reasons** for admin actions (especially revocations)
2. **Use refunds cautiously** - they cannot be undone
3. **Monitor admin_actions** regularly for audit trail
4. **Test in development** before performing actions in production
5. **Keep coin settings consistent** - changes affect all users
6. **Backup database** before bulk operations

## Security Considerations

- Admin access is role-based, not hardcoded
- All admin actions are logged and auditable
- RLS policies prevent direct table manipulation
- RPC functions use SECURITY DEFINER with proper checks
- Atomic transactions prevent race conditions
- Input validation prevents negative balances

## Support

For issues or questions about the Admin Panel:
1. Check admin_actions logs for recent operations
2. Review Supabase logs for errors
3. Verify RLS policies are correct
4. Check that admin user has proper role assignment
