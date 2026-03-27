

# Plan: Fix Critical ZANIA Issues — Orders, Sync, Rendering, Notifications

## Summary

Six critical issues need resolution: vendor order visibility, URL protocol handling, Chrome rendering bugs, dynamic module errors, frontend-backend sync, and notifications. This plan addresses each systematically.

---

## Issue Analysis

### 1. Vendor Orders Missing
**Root cause**: CheckoutPage stores order items as `{name, price, quantity, image}` — no `product_id` or `vendor_id` is saved. VendorDashboard filters orders by matching `item.productId || item.product_id` against vendor product IDs, but these fields don't exist in the stored items.

**Fix**: Include `product_id` and `vendor_id` in each order item during checkout. Update VendorDashboard to also subscribe to real-time order changes.

### 2. Unsupported Protocol Error (Facebook/WhatsApp)
**Root cause**: Likely invisible Unicode characters in shared URLs or missing/incorrect canonical URL. The current canonical is `https://zania.co.ke/` which is correct, but sharing from social apps may hit redirect issues.

**Fix**: Clean up `index.html` meta tags, ensure all OG URLs use clean ASCII, add proper redirect handling in the published domain config.

### 3. Chrome/PWA Rendering Bug (Shaking/Flickering)
**Root cause**: The PWA `selfDestroying: true` config plus `clearStaleCaches()` in main.tsx aggressively clear caches on every load, which can cause re-render thrashing. Also, CSS `backdrop-filter` on `.glass` class can cause compositor layer issues in Chrome.

**Fix**: Add `will-change: transform` to scrolling containers, use `transform: translateZ(0)` for hardware acceleration on key elements, and optimize the glass morphism CSS.

### 4. Dynamic Module Error
**Root cause**: Stale service worker caches serving outdated chunk hashes after deployments. The `clearStaleCaches` in main.tsx should handle this, but it runs after the app already tries to load modules.

**Fix**: Add a global error handler that catches dynamic import failures and forces a page reload (one-time retry pattern).

### 5. Frontend-Backend Sync
**Root cause**: CheckoutPage silently falls back to localStorage on DB errors (`catch { /* fallback to local */ }`). Orders page and admin may read from different sources.

**Fix**: Make the database insert the primary path (throw on failure for authenticated users), ensure customer profiles are created via the existing `handle_new_user` trigger, and add real-time subscriptions where missing.

### 6. Notifications System
**Root cause**: The `notifications` table exists and has RLS policies, but no code inserts notifications on order creation. The edge function `send-order-notification` handles email but not in-app notifications.

**Fix**: Insert notifications for admin, vendor, and customer when orders are created. Add a notification bell to the vendor dashboard.

---

## Implementation Steps

### Step 1: Fix Order Items to Include Product & Vendor IDs
**Files**: `src/pages/CheckoutPage.tsx`, `src/components/Checkout/CheckoutDialog.tsx`

- Update `orderItems` mapping to include `product_id` and `vendor_id` from the cart items
- Cart items already contain `item.product` with full product data including `id` and `vendor_id`
- Change: `orderItems = cartState.items.map(item => ({ name: item.product.name, price: item.product.price, quantity: item.quantity, image: item.product.image, product_id: item.product.id, vendor_id: item.product.vendor_id }))`

### Step 2: Add Real-time Order Subscription to Vendor Dashboard
**Files**: `src/pages/VendorDashboard.tsx`

- Subscribe to `postgres_changes` on `orders` table
- On new order, check if any item's `product_id` matches vendor's products
- Update orders list in real-time

### Step 3: Fix Dynamic Module Import Error
**Files**: `src/App.tsx`

- Add a global `window.addEventListener('error')` handler that detects "Failed to fetch dynamically imported module" and triggers `window.location.reload()` once (using sessionStorage flag to prevent infinite loops)

### Step 4: Fix Chrome Rendering/Flickering
**Files**: `src/index.css`

- Add `transform: translateZ(0)` to scrolling containers
- Add `-webkit-overflow-scrolling: touch` for mobile
- Reduce backdrop-filter usage to prevent compositor issues
- Add `will-change: scroll-position` to main scroll containers

### Step 5: Fix Frontend-Backend Sync
**Files**: `src/pages/CheckoutPage.tsx`

- Remove silent catch that swallows DB errors for authenticated users
- Ensure order creation fails visibly if DB insert fails (don't silently fall back to localStorage for logged-in users)
- Keep localStorage as backup copy, not primary

### Step 6: Implement In-App Notifications on Order Creation
**Files**: `src/pages/CheckoutPage.tsx`, `src/pages/VendorDashboard.tsx`

- After successful order creation, insert notification records:
  - Admin notification: "New order #XYZ placed"
  - Vendor notification (for each vendor with items in the order): "New order for your product"
  - Customer notification: "Your order #XYZ has been confirmed"
- Use a server-side approach via the existing `send-order-notification` edge function to insert notifications (avoids RLS issues since only admins can insert notifications)
- Alternative: Create a new DB function `notify_order_placed` that runs as security definer

### Step 7: Fix URL Protocol Issue
**Files**: `index.html`

- Clean any invisible Unicode characters from meta tag URLs
- Ensure all `og:url`, `canonical`, and `twitter:` meta tags use clean `https://zania.co.ke` URLs
- Remove any zero-width characters that may have been introduced

---

## Technical Details

**Database changes needed**:
- Create a security definer function `notify_order_placed(order_id, order_number, user_id, items)` that inserts notifications for admin, vendor(s), and customer

**Edge function updates**:
- Update `send-order-notification` to also insert in-app notification records

**CSS performance fixes**:
- Hardware-accelerated scrolling layers
- Reduced compositor layer count from backdrop-filter

**Error recovery pattern**:
```typescript
// Dynamic import error recovery
window.addEventListener('error', (e) => {
  if (e.message?.includes('dynamically imported module')) {
    if (!sessionStorage.getItem('module_retry')) {
      sessionStorage.setItem('module_retry', '1');
      window.location.reload();
    }
  }
});
```

