# Medication Lists Report Addendum

This addendum documents the Medication Lists module for inclusion in the university project report. No PDF or Word report was available in the frontend repository, so this file provides the technical content and screenshot checklist needed for a later report update.

## Module summary

PharmaWell customers can save reusable medication lists, search and select catalog medicines, adjust desired quantities, save the current cart as a list, edit or delete saved lists, and order directly from a saved list. The module uses the existing React Router, Axios authentication client, TanStack Query cache, React Hook Form, Zod, Tailwind tokens, shared Sheet/Button/Input/Pagination components, and existing order-detail lifecycle.

## Backend integration

The frontend integrates the deployed MedicationLists API through five relative paths:

- `GET /medication-lists`
- `POST /medication-lists`
- `PATCH /medication-lists/{listId}`
- `DELETE /medication-lists/{listId}`
- `POST /medication-lists/{listId}/order`

The collection GET is the authoritative source because the backend does not expose an individual-list GET endpoint. List order creation delegates to the backend order service and returns the existing `Order` response. The frontend does not duplicate cart checkout, clear the cart, or delete the saved list after ordering.

## Security and permissions

The three routes are protected by the existing Customer-only `RoleRoute`. Guests are redirected to login, Admin users are sent to the admin default route, and Admin navigation/sidebar surfaces do not expose Medication Lists. Backend JWT ownership validation remains authoritative. No customer ID is sent in create requests.

## Data and business behavior

The list estimate is merchandise-only. Current stock, final prices, prescription restrictions, delivery, and order totals are checked by the backend at order time. List items without an available product remain visible and can be removed. A saved list is not a stock reservation. The ordinary cart remains intact throughout list creation and saved-list checkout.

## Validation and cache behavior

Titles are trimmed and limited to 100 characters. Lists require at least one item, product IDs use the 24-character ObjectId format, and quantities are integers from 1 to 100. Address, optional phone, and prescription note validation matches the deployed order contract. Duplicate titles surface the backend 409 response.

Medication-list mutations invalidate the list collection. Product and order mutations invalidate lists when prices, availability, or prescription state may change. Saved-list order creation invalidates orders, admin order/dashboard data, products, cart, and lists. Logout clears all TanStack Query state. Initial medication-list and product-picker failures provide retry actions; the save dialog does not treat a failed list request as an empty collection.

The cart provider exposes initial loading, load errors, and background-refresh state. Cart loading uses a responsive skeleton, failed initial loads offer retry, and a background failure keeps the last successful cart visible. Cart mutations preserve cached data and surface safe recovery messages without clearing the cart or creating unhandled promise rejections.

## Suggested screenshots

1. My Medication Lists page with multiple list cards.
2. Create/edit list sheet showing search, category filter, pagination, selected medicines, and quantities.
3. Product details page with Save to Medication List action.
4. Catalog card with compact save action and cart action.
5. Cart page showing Save Cart as List while cart contents remain present.
6. Medication list detail page showing unavailable item handling and estimated merchandise total.
7. Saved-list checkout with delivery, prescription validation, cash-on-delivery, and estimate summary.
8. Customer mobile navigation containing Medication Lists.
9. Guest redirect and Admin route restriction evidence.
10. Existing order detail page after an authorized saved-list order.
