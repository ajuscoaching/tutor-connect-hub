-- Add new transaction types for admin actions
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'admin_grant_paid';
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'admin_grant_free';
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'refund_paid';
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'refund_free';