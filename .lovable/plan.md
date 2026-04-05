

# Plan: Fix security_audit_logs Error + Enable Leaked Password Protection

## Problem
`useAuditLog.tsx` inserts into `security_audit_logs` which doesn't exist. The real table is `audit_logs` with the same columns. This causes 400 errors on every admin page load via `SecurityProvider`.

## Fix 1: Redirect useAuditLog to audit_logs table

**File**: `src/hooks/useAuditLog.tsx`

Change `.from('security_audit_logs')` to `.from('audit_logs')` and map fields to match the existing `audit_logs` schema:
- `resource_type` → `entity_type`
- `resource_id` → `entity_id`
- `metadata` → `new_values`

The `audit_logs` table already has: `user_id`, `action`, `entity_type`, `entity_id`, `new_values`, `user_agent`, and proper RLS (authenticated can insert where `auth.uid() = user_id`, admins full access).

## Fix 2: Enable Leaked Password Protection

Use the `cloud--configure_auth` tool to enable the HIBP password check for signups.

## Fix 3: Test Vendor Edit/Delete

Navigate to admin vendor management and execute edit and delete actions via browser tools to confirm they work end-to-end.

## Execution Order
1. Fix `useAuditLog.tsx` (one-line table name + field mapping change)
2. Enable leaked password protection via auth config
3. Browser-test vendor edit/delete actions

