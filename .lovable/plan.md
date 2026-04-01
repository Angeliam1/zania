

# Plan: Marketplace Overhaul — Parallel Execution

## Summary
Five workstreams executed in parallel: (1) DB schema additions for categories ordering + vendor store pages, (2) Admin panel full visibility fixes, (3) Vendor public store pages, (4) Category navigation drill-down with sort ordering, (5) Mobile menu fixes.

---

## Current State Assessment

- **Stock**: Already uses `products.stock_quantity` as single source. No duplicates found — this is already correct.
- **Admin product visibility**: `useDatabaseProducts` filters `is_active = true` — admin sees all active products with vendor joins. Already has Vendor column. Working.
- **Categories**: `parent_id` field exists. Mobile sidebar already implements drill-down (MarketplaceHeader lines 183-253, MarketplaceBottomNav). Desktop nav shows flat list (top 8 only). Missing: `sort_order` column for manual ordering.
- **Mobile menu**: Already uses `fixed` positioning with z-index 60-61. Sidebar slides from left. Working correctly.
- **Vendor store page**: Does NOT exist. No `/vendor/:slug` route. This is a new feature.
- **Admin powers**: Vendor management exists in KilimallAdmin (VendorsManager). Product edit/delete works. Orders visible. Analytics present.

---

## Workstream 1: Database — Categories Sort Order

**Migration:**
- Add `sort_order INTEGER DEFAULT 0` to `categories` table
- Update `useCategories` hook to order by `sort_order ASC, name ASC`

**Files:**
- New migration SQL
- `src/hooks/useCategories.tsx` — change `.order('name')` to `.order('sort_order').order('name')`

---

## Workstream 2: Admin Category Sort Management

**In `CategoryManager.tsx` (KilimallAdmin):**
- Add sort_order input field to category create/edit forms
- Allow admin to set display order per category

**Files:**
- `src/components/KilimallAdmin/CategoryManager.tsx`

---

## Workstream 3: Vendor Public Store Page (New Feature)

**Create `/vendor/:vendorId` route** that displays:
- Vendor profile header (store_name, logo, verified badge, description)
- Product grid filtered by `vendor_id`
- Category filters within vendor's products
- Reviews/ratings summary

**Files:**
- New: `src/pages/VendorStorePage.tsx`
- `src/App.tsx` — add route `/vendor/:vendorId`
- Update product cards to link vendor name to `/vendor/:vendorId`

---

## Workstream 4: Desktop Category Nav — Hierarchical

**Current:** Desktop nav bar shows flat list of first 8 categories.
**Fix:** Show only top-level categories. On hover, show dropdown with subcategories.

**Files:**
- `src/components/Marketplace/MarketplaceHeader.tsx` — lines 148-164, replace flat list with hover dropdown menus showing subcategories

---

## Workstream 5: Admin Communication to Vendors

**Add simple messaging/notification capability:**
- Admin can send announcement notifications to all vendors or specific vendor
- Uses existing `notifications` table with vendor's `user_id`

**Files:**
- `src/components/KilimallAdmin/VendorsManager.tsx` — add "Send Message" button per vendor
- Insert into `notifications` table targeting vendor's `user_id`

---

## Technical Details

### Database Migration
```sql
ALTER TABLE public.categories 
ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0;
```

### Category Hook Update
```typescript
// useCategories.tsx
.order('sort_order')
.order('name');
```

### Vendor Store Page (key structure)
```typescript
// VendorStorePage.tsx
const { vendorId } = useParams();
// Fetch vendor profile
const { data: vendor } = await supabase.from('vendors')
  .select('store_name, store_description, logo_url, is_verified')
  .eq('id', vendorId).single();
// Fetch vendor products
const { data: products } = await supabase.from('products')
  .select('*, product_images(*), categories(*)')
  .eq('vendor_id', vendorId).eq('is_active', true);
```

### Desktop Category Dropdown
Replace the flat category list with a hover-triggered dropdown that shows subcategories for each parent, reusing the same `parent_id` hierarchy already in the database.

---

## Validation Checklist

1. **Stock**: Same `stock_quantity` value shown in admin, vendor dashboard, and frontend product cards
2. **Admin Panel**: All vendor products visible with vendor name column; edit/delete functional
3. **Categories**: Sort by `sort_order`; desktop shows dropdown subcategories on hover; mobile drill-down unchanged
4. **Vendor Stores**: `/vendor/:id` resolves; shows correct products, stock, and profile
5. **Mobile Menu**: Opens from left, fixed position, fully scrollable

