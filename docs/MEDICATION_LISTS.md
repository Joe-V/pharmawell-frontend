# Medication Lists

## 1. Purpose and scope

Medication Lists let authenticated customers save frequently used medicines and quantities for reuse. The module integrates the existing React storefront with the deployed ASP.NET Core API. It does not reserve stock, replace the shopping cart, or create a new order lifecycle.

The customer can create and edit lists, add medicines from product surfaces, save the current cart as a list, delete lists, inspect availability and estimates, and place a direct saved-list order.

## 2. Customer journeys

1. Open **My Medication Lists** from the customer navigation or profile shortcut.
2. Create a list with a title, search medicines, filter by category, add products, adjust quantities, and save.
3. Open a list to inspect item prices, quantities, prescription requirements, availability, and the merchandise estimate.
4. Edit the title or replace the complete item collection. Duplicate selections merge quantities and are capped at 100 per product.
5. Choose **Order List**, enter delivery details, add a prescription reference when required, and submit the direct list-order request.
6. After success, the existing order detail, tracking, cancellation, admin fulfillment, and receipt flows handle the new order.

The product detail page and catalog cards expose **Save to Medication List**. The cart exposes **Save Cart as List**; it never changes or clears the cart.

## 3. Routes and permissions

| Route | Access | Responsibility |
| --- | --- | --- |
| `/medication-lists` | Customer only | List collection, create, edit, and delete |
| `/medication-lists/:listId` | Customer only | Details, availability, edit, delete, and order entry point |
| `/medication-lists/:listId/checkout` | Customer only | Direct saved-list checkout |

`RoleRoute` redirects unauthenticated users to `/login` with the original location and sends non-customers to their role default. Admin navigation and AdminSidebar do not expose the module. Backend ownership and authorization remain the final security boundary; the client never sends `customerId`.

Private medication-list routes are disallowed in `public/robots.txt` and excluded from `public/sitemap.xml`. Robots rules are discoverability controls, not authorization.

## 4. API contract

The shared Axios client base URL already includes `/api`; feature paths therefore use the relative paths below.

| Method | Relative path | Response |
| --- | --- | --- |
| GET | `/medication-lists` | `ApiWrapper<MedicationListResponse[] | null>` |
| POST | `/medication-lists` | `ApiWrapper<MedicationListResponse>` |
| PATCH | `/medication-lists/{listId}` | `ApiWrapper<MedicationListResponse>` |
| DELETE | `/medication-lists/{listId}` | Generic object API wrapper |
| POST | `/medication-lists/{listId}/order` | `ApiWrapper<OrderResponse>` |

There is no individual-list GET endpoint. `useMedicationList(listId)` derives the selected list from the authoritative collection query.

### Create/update models

```ts
type MedicationListItemRequest = {
  productId: string
  quantity: number
}

type CreateMedicationListRequest = {
  title: string
  items: MedicationListItemRequest[]
}

type UpdateMedicationListRequest = {
  title?: string
  items?: MedicationListItemRequest[]
}
```

PATCH item updates replace the backend item collection. The editor sends the complete selected item set only when items changed; title-only edits send only `title`.

### Response models

```ts
type MedicationListItem = {
  productId: string
  productName: string
  activeIngredient: string | null
  unitPrice: number
  quantity: number
  inStock: boolean
  requiresPrescription: boolean
}

type MedicationList = {
  listId: number
  title: string
  createdAt: string
  updatedAt: string
  items: MedicationListItem[]
  estimatedTotal: number
}
```

The live Swagger marks response collections and some response strings nullable. `medicationListApi.ts` normalizes null collections to `[]`, nullable titles to a display fallback, nullable product names to `Unavailable medicine`, and nullable product IDs to an unavailable entry. The UI does not fabricate prices or stock levels.

### Direct list order

```ts
type OrderMedicationListRequest = {
  shippingAddress: string
  phoneNumber?: string
  prescriptionNote?: string
}
```

The request is sent directly to `POST /medication-lists/{listId}/order`. The frontend does not convert the list into cart items and does not call the ordinary cart checkout endpoint. The returned `Order` is authoritative for subtotal, delivery fee, total, status, and item pricing.

## 5. Feature architecture

```text
src/features/medication-lists/
├── api/medicationListApi.ts
├── components/
│   ├── AddToMedicationListDialog.tsx
│   ├── MedicationListCard.tsx
│   ├── MedicationListEditor.tsx
│   ├── MedicationListForm.tsx
│   ├── MedicationListItemRow.tsx
│   ├── MedicationListPricingSummary.tsx
│   ├── MedicationProductPicker.tsx
│   └── SaveCartAsMedicationListDialog.tsx
├── hooks/useMedicationLists.ts
├── pages/
│   ├── MedicationListCheckoutPage.tsx
│   ├── MedicationListDetailPage.tsx
│   └── MedicationListsPage.tsx
├── schemas/medicationListSchema.ts
└── types/medicationList.ts
```

`medicationListApi.ts` uses the existing `apiClient`, `ApiWrapper`, `unwrapApiData`, and order normalizer. `useMedicationLists.ts` owns query and mutation integration. The editor combines a React Hook Form title field with local selected-item state because the product picker is server-paginated. Shared storefront components continue to supply inputs, buttons, badges, pagination, sheets, and confirmation dialogs.

## 6. Component and hook responsibilities

- `MedicationListsPage`: loading, empty, error, collection cards, create/edit state, and delete confirmation.
- `MedicationListCard`: list metadata, estimated merchandise total, view/edit/delete/order actions.
- `MedicationListEditor` and `MedicationListForm`: create/edit sheet, title validation, complete item replacement semantics, and save errors.
- `MedicationProductPicker`: debounced product search, category filtering, server pagination, and duplicate selection merging.
- `MedicationListItemRow`: quantity limits, removal, unavailable-product display, and per-item estimates.
- `MedicationListDetailPage`: normalized item details, product links when IDs are available, unavailable entries, and list actions.
- `MedicationListCheckoutPage`: delivery form, prescription validation, estimated summary, direct order mutation, and recovery from server errors.
- `AddToMedicationListDialog`: reusable save action for product details and medicine cards; existing lists preserve their items and merge duplicate product quantities.
- `SaveCartAsMedicationListDialog`: creates a list from current cart IDs and quantities without clearing or mutating the cart.
- `useMedicationList(listId)`: resolves one list from GET `/medication-lists`; it never assumes an unsupported detail endpoint.

## 7. Validation and error handling

Client validation mirrors the deployed contract:

- Title is trimmed, required, and at most 100 characters.
- A created list requires at least one item.
- Product IDs must match the 24-character MongoDB ObjectId format.
- Quantities are whole numbers from 1 through 100. Quantity fields remain editable while typing, including temporarily empty values, and are validated before submission.
- Adding a duplicate medicine merges quantities without truncation. If the combined quantity would exceed 100, the save is rejected with the remaining capacity and the existing list is left unchanged.
- Shipping addresses are 5–300 characters.
- Phone is optional, but when entered it is limited to 20 characters and checked as a phone format.
- Prescription notes are limited to 1000 characters and required when list data indicates restricted products.

The API remains authoritative for product existence, duplicate titles, current stock, category restrictions, and order validation. Existing `ApiException` conversion exposes 400, 401, 403, 404, 409, network, and server messages through the feature UI. Duplicate-title conflicts are not swallowed. Failed mutations do not automatically retry and do not discard unsaved editor form state. Product-list and saved-list fetch failures show a retry action and are never treated as an empty list.

Unavailable response items remain visible in detail/editor views and can be removed. A saved list is not a reservation.

## 8. Query caching and invalidation

`queryKeys.medicationLists.all` is centralized in `src/lib/queryKeys.ts`. The list query only runs for the authenticated Customer role. Logout and unauthorized-session cleanup already clear the entire QueryClient, which removes private medication-list state. The reusable product-save dialog waits for the initial list request before choosing Existing List or New List, preserves manual choices during refetches, and requires a valid selection if a list disappears.

The cart has its own customer-scoped query key. Its initial request displays a skeleton and a retry state rather than a false empty cart. Background refresh failures retain the last successful cart, while cart and medication-list data remain independent.

Successful create, update, and delete mutations invalidate only the medication-list collection. Product and category create/update/stock/delete mutations and order mutations also invalidate medication lists because prices, availability, or prescription requirements may change. A direct medication-list order invalidates customer orders, Admin order/dashboard data, product data, cart data, and medication lists. Cart invalidation refetches the existing cart; it does not clear or replace it.

## 9. Pricing and inventory behavior

`estimatedTotal` is a merchandise-only estimate returned by the backend. The checkout page adds the existing `ESTIMATED_DELIVERY_FEE` for a pre-submit estimate. The backend recalculates current stock, prescription eligibility, unit prices, delivery, and final order totals during direct list checkout. After a successful order, returned Order fields are authoritative.

The frontend does not fabricate `imageUrl` or exact `stockQuantity` for list items because the medication-list response does not include them. It uses the standard pill placeholder and the response's `inStock` flag. Product links are shown only when a valid product ID exists.

## 10. Saved-list checkout integration

Saved-list checkout collects address, optional phone, and conditional prescription note. It posts to the list-order endpoint and then navigates to `/my-orders/{orderId}` with `{ orderPlaced: true }`, matching the existing order-detail success flow.

The operation does not:

- add list items to the cart;
- clear or replace the cart;
- call `POST /orders` a second time;
- delete the saved list; or
- create a separate order lifecycle.

Stale stock or changed prescription rules return the backend error. The page keeps the form available, offers a list refresh, and lets the customer edit the saved list before retrying.

## 11. Manual demonstration steps

Use a dedicated test Customer account and an isolated/demo backend. Do not place a real production order without explicit authorization.

1. Open `/medication-lists` as a guest and verify redirect to login; sign in as Customer.
2. Create a list with multiple medicines, including a duplicate selection, and verify quantity merging.
3. Search by active ingredient, filter by category, paginate results, change quantities, remove a medicine, and save.
4. Reload `/medication-lists/{listId}` directly and verify details, dates, prices, badges, and availability.
5. Rename the list without changing items; verify a title-only PATCH. Then change items; verify the complete item collection is preserved.
6. Save a medicine from product details and from a catalog card. Verify the save action does not open product details.
7. Add items to the cart, use **Save Cart as List**, and verify cart items remain unchanged.
8. Trigger a duplicate title and verify the 409 message is readable and the form remains usable.
9. Delete from the list page and details page; verify confirmation, feedback, and return behavior.
10. Open list checkout, verify estimated subtotal/delivery/total, test address and phone validation, and confirm prescription validation for restricted products.
11. With authorized test data, submit one list order and verify navigation to the existing order detail, order history visibility, saved-list reuse, and unchanged cart contents.
12. Verify Admin users do not see customer list navigation/actions and cannot access the protected routes.
13. Check mobile navigation, dark/light themes, direct route refresh, out-of-stock entries, and unavailable list items.

## 12. Known limitations

- The deployed API exposes no individual medication-list GET endpoint, so detail pages load the authenticated collection and resolve `listId` client-side.
- The medication-list response does not include images or exact stock quantities; the UI intentionally uses a placeholder and `inStock` only.
- Delivery and grand totals shown before submission are estimates. The created Order response is authoritative.
- Runtime testing against private endpoints requires a valid dedicated Customer session; this repository validation can compile and lint the integration but must not claim an authenticated order was placed without that session.
