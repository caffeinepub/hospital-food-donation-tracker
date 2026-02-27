# Hospital Food Donation Tracker

## Current State
- Dashboard shows summary stats
- Hospitals page lists hospitals; clicking opens Food Distribution view
- Food Distribution shows patient phone number, patient name, quantity input, and "given" checkbox
- Recipients page allows adding recipients with name, phone number, and hospital
- All pages are visible to everyone without login

## Requested Changes (Diff)

### Add
- Internet Identity login/logout button
- Admin role: logged-in users are treated as admins
- Admin-only access: Recipients page, Food Distribution details (phone numbers, patient details), Hospitals management
- Public (non-admin) view: only Dashboard is visible/accessible; sidebar shows only Dashboard; admin-only nav items are hidden

### Modify
- Remove "patient name" field from:
  - Recipient type (backend: remove `name` field)
  - Recipients page form (remove Full Name input)
  - Recipients table (remove Name column)
  - FoodDistribution table (remove Patient Name column; avatar initial based on phone number or index)
  - Seed data (remove name values)
- Sidebar: hide Recipients, Hospitals, Daily Report, and Food Distribution nav items for non-admins
- FoodDistribution: hide phone numbers from non-admins (they can't reach this page anyway)

### Remove
- Patient name from all data models, forms, and displays

## Implementation Plan
1. Update Motoko backend: remove `name` from Recipient type and all usages; update `createRecipient` signature; update seed data
2. Re-generate backend bindings (backend.d.ts)
3. Update frontend:
   - Add Internet Identity login hook; expose `isAdmin` (true when logged in)
   - Sidebar: show/hide nav items based on `isAdmin`
   - App.tsx: redirect non-admins away from protected pages to Dashboard
   - Recipients page: remove name field from form and table
   - FoodDistribution: remove Patient Name column; guard page for admin only
   - Add a Login/Logout button in sidebar or header
