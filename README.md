# PharmaWell — Online Pharmacy & Healthcare Store

![PharmaWell logo](public/pharmawell-logo.png)

PharmaWell is a responsive online pharmacy and healthcare storefront created for a university Web Engineering project. Customers browse medicines, manage a persistent cart, save reusable medication lists, submit prescription references, place orders, track delivery, and download receipts. Admin users manage products, categories, inventory, prescription reviews, fulfillment, and revenue metrics.

The project uses a decoupled client-server architecture:

- **Frontend:** React SPA built with Vite and deployed on Vercel.
- **Backend:** ASP.NET Core REST API deployed on Railway.
- **Database:** MongoDB, approved by the project TA.
- **Authentication:** JWT access/refresh tokens and Google OAuth.

## Live Application and Resources

- [Live frontend](https://pharmawell-frontend.vercel.app/)
- [Frontend GitHub repository](https://github.com/Joe-V/pharmawell-frontend)
- [Swagger documentation](https://online-pharmacy-healthcare-store-api-production.up.railway.app/swagger/index.html)
- [OpenAPI specification](https://online-pharmacy-healthcare-store-api-production.up.railway.app/swagger/v1/swagger.json)
- [Production API base URL](https://online-pharmacy-healthcare-store-api-production.up.railway.app/api)

## Implemented Features

### Guest

- Public homepage, categories, medicine catalog, and product details.
- Search by product name or active ingredient.
- Server-side category filtering and pagination.
- Login and registration.

### Customer

- Profile management and persistent, stock-aware shopping cart.
- Customer-only medication lists with create, edit, delete, reorder, and save-from-product/cart flows.
- Checkout with delivery details and prescription references.
- Server-authoritative order pricing.
- Order history, delivery tracking, and pending-order cancellation.
- Downloadable PDF receipts and standalone PDF printing.

### Admin / Pharmacist

- Dashboard with backend-provided counts and recent delivered revenue.
- Product, category, inventory, and stock-adjustment management.
- Prescription and ordinary order review.
- Approval, rejection, dispatch, and delivery actions.
- Server-side order filtering, pagination, and exact order-ID lookup.
- Downloadable order receipts.

Admin and Pharmacist are one privileged backend role. The frontend represents that role as `Admin`.

## Additional Implemented Features

- Google authentication, email verification, password recovery, and password resetting.
- Access-token and refresh-token management.
- Light and dark themes, responsive layouts, and keyboard-accessible global search.
- React Hook Form and Zod validation.
- Loading, empty, error, and operation-feedback states.
- Selectable-text PDF receipts with automatic pagination.
- Legacy-order pricing compatibility when historical pricing fields are absent.
- Medication Lists are integrated with the deployed customer API and preserve the ordinary cart flow.

## Technology Stack

Versions below are the resolved direct-package versions in `package-lock.json`.

### Production dependencies

| Package | Version | Purpose |
| --- | ---: | --- |
| React / React DOM | 19.3.1 | UI and browser rendering |
| React Router | 8.5.3 | Client-side routing and guards |
| TypeScript | 6.0.3 | Static typing |
| Vite | 8.4.0 | Development server and bundler |
| Tailwind CSS / `@tailwindcss/vite` | 4.3.5 | Styling and Vite integration |
| TanStack Query | 5.108.4 | Server-state fetching, caching, and invalidation |
| Axios | 1.21.1 | HTTP client and auth interceptors |
| React Hook Form | 7.92.0 | Form state |
| Zod / `@hookform/resolvers` | 4.6.7 / 7.0.9 | Validation and form integration |
| `@react-oauth/google` | 0.13.5 | Google OAuth |
| Lucide React | 1.82.0 | Interface icons |
| Font Awesome packages | 7.3.1 / 3.5.0 | Brand and icon bindings |
| Three.js | 0.187.0 | Homepage 3D scene |
| jsPDF | 4.2.1 | PDF generation |
| jsPDF AutoTable | 5.0.9 | PDF item tables and pagination |

### Development dependencies

| Package | Resolved version | Purpose |
| --- | ---: | --- |
| ESLint / `@eslint/js` | 10.16.0 / 10.0.1 | Linting |
| TypeScript ESLint | 8.74.0 | TypeScript lint integration |
| ESLint React Hooks / Refresh | 7.1.1 / 0.5.8 | React-specific lint rules |
| `@vitejs/plugin-react` | 6.3.0 | React Fast Refresh |
| TanStack Query Devtools | 5.108.4 | Query inspection |
| `@types/node` / React types | 26.6.11 / 19.3.3 | TypeScript definitions |
| `@types/react-dom` / `@types/three` | 19.3.0 / 0.187.0 | TypeScript definitions |
| globals | 17.14.0 | ESLint environment globals |

The lockfile is the authoritative record of resolved versions.

```bash
npm ls --depth=0
npm ls --all
```

## Repository Structure

```text
public/                         # Static files copied to the build
  pharmawell-logo.png          # Current PharmaWell logo
src/components/                 # Layout, profile, shared, and UI primitives
src/context/                    # Auth, cart, and theme providers
src/features/auth/              # Auth API, schemas, components, and pages
src/features/storefront/        # Catalog, cart, checkout, and product features
src/features/medication-lists/  # Saved medication lists, editor, picker, and list checkout
src/features/orders/            # Orders, tracking, actions, and PDF receipts
src/features/admin/             # Dashboard and management features
src/routes/                     # Browser router and route guards
src/lib/                        # API, query, storage, formatting, and constants
src/types/                      # Shared API types
src/schemas/                    # Checkout schema
src/pages/profile/              # Customer profile page
docs/                           # Repository setup documentation
```

There is no separate `src/layouts/` directory; layout components are under `src/components/layout/` and `src/features/admin/components/`.

## Application Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Homepage |
| `/categories` | Public | Category catalog |
| `/products` | Public | Searchable, filterable medicine catalog |
| `/products/:productId` | Public | Product details |
| `/profile` | Customer | Customer profile |
| `/cart` | Customer | Persistent cart |
| `/checkout` | Customer | Delivery and order submission |
| `/my-orders` | Customer | Personal order history |
| `/my-orders/:orderId` | Customer | Order details, tracking, and receipt actions |
| `/medication-lists` | Customer | Saved medication lists |
| `/medication-lists/:listId` | Customer | List details, editing, deletion, and ordering |
| `/medication-lists/:listId/checkout` | Customer | Direct saved-list checkout |
| `/admin` | Admin | Dashboard and revenue |
| `/admin/products` | Admin | Product and inventory management |
| `/admin/categories` | Admin | Category management |
| `/admin/orders` | Admin | Order filtering and fulfillment |
| `/admin/orders/:orderId` | Admin | Order review, status actions, and receipt |
| `/admin/profile` | Admin | Admin profile |
| `/login` | Guest only | Password or Google login |
| `/register` | Guest only | Registration |
| `/verify-email` | Guest flow | Email verification |
| `/forgot-password` | Guest flow | Recovery request |
| `/reset-password` | Recovery link | Password reset |
| `/password-reset-success` | Public | Reset confirmation |

`RoleRoute` protects customer and Admin routes; the backend remains the final authorization authority.
Medication list routes are customer-only. Guests are redirected to login, Admin users are redirected to their admin portal, and no medication-list link or action is rendered for Admin users.

## Quick Start

Use Node.js **22.22 or newer** and npm 10 or newer.

```bash
git clone https://github.com/Joe-V/pharmawell-frontend.git
cd pharmawell-frontend
npm ci
```

Copy `.env.example` to `.env.local`, configure the values, and run:

```powershell
Copy-Item .env.example .env.local
npm run dev
```

Open the local address displayed by Vite, normally `http://localhost:5173/`. See [Local Setup and Configuration](docs/SETUP.md) for the full guide.

## Environment Configuration

| Variable | Required? | Purpose | Example |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | No, but recommended | Axios API base URL; source has the Railway API as fallback | `https://online-pharmacy-healthcare-store-api-production.up.railway.app/api` |
| `VITE_GOOGLE_CLIENT_ID` | No | Enables Google OAuth; absent means Google sign-in is unavailable | `YOUR_GOOGLE_CLIENT_ID` |

Configure these in `.env.local` and Vercel Project Settings. Vite embeds `VITE_` variables in the client bundle, so never put private secrets, database credentials, JWT signing keys, access tokens, or refresh tokens in them.

## API Integration

- Axios attaches Bearer access tokens, unwraps `{ Success, StatusCode, data, message }`, refreshes eligible expired tokens, and converts failures to `ApiException`.
- TanStack Query handles fetching, caching, pagination, filtering, and mutation invalidation.
- The backend calculates `subtotal`, `deliveryFee`, and `totalPrice`; the frontend displays them and supports historical-order fallbacks.
- Dashboard `revenue` is consumed directly from the backend and covers up to 10 recent delivered orders by creation date.
- Checkout uses the saved-cart flow by omitting explicit order items. Cart refresh is separate; the frontend does not claim cart cleanup is atomic.
- Medication list API paths are `/medication-lists`, `/medication-lists/{listId}`, and `/medication-lists/{listId}/order`; the shared Axios client supplies `/api`.
- Saved-list checkout posts only delivery and prescription fields to `/medication-lists/{listId}/order`. It does not copy items into the cart, clear the cart, duplicate an order, or delete the saved list.
- Medication-list quantities are whole numbers from 1 to 100; duplicate saves merge without silent truncation and reject over-limit totals. Initial cart/list loading has explicit skeleton, retry, and cached-data recovery states.
- The backend controls current stock, prescription rules, final prices, and created-order totals. `estimatedTotal` and the delivery fee shown before submission are explicitly estimates.
- Product/category mutations, normal order mutations, and medication-list order creation invalidate medication-list data. A medication-list order also invalidates order, admin, product, and cart queries so the existing cart is refetched without being cleared.

### Medication Lists

Customers can create lists from `/medication-lists`, save a product from the catalog or product details, or save the current cart without changing it. The reusable editor uses server-paginated medicine search, category filtering, debounced queries, duplicate-quantity merging, React Hook Form, and Zod validation. List details use the collection endpoint because the backend does not expose an individual-list GET endpoint.

The feature uses these reusable components: `MedicationListCard`, `MedicationListEditor`, `MedicationListForm`, `MedicationProductPicker`, `MedicationListItemRow`, `MedicationListPricingSummary`, `AddToMedicationListDialog`, and `SaveCartAsMedicationListDialog`.

The deployed API contracts are:

| Method | Relative path | Purpose |
| --- | --- | --- |
| GET | `/medication-lists` | Retrieve the authenticated customer's lists |
| POST | `/medication-lists` | Create a list with a title and product/quantity items |
| PATCH | `/medication-lists/{listId}` | Update the title and/or replace the complete item collection |
| DELETE | `/medication-lists/{listId}` | Delete an owned list |
| POST | `/medication-lists/{listId}/order` | Create an order directly from an owned saved list |

See [Medication Lists Technical Guide](docs/MEDICATION_LISTS.md) for request models, validation rules, route permissions, manual demonstration steps, and known limitations.

## Development Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check and build production bundle |
| `npm run preview` | Preview the built `dist/` directory |

## Deployment

The existing `vercel.json` rewrites unmatched routes to `/index.html` for SPA deep links. The build command is `npm run build` and the output directory is `dist`. Configure `VITE_API_BASE_URL` and optionally `VITE_GOOGLE_CLIENT_ID` in Vercel. The Railway API must allow the Vercel origin through ASP.NET Core CORS, and Google OAuth should authorize both `http://localhost:5173` and `https://pharmawell-frontend.vercel.app`.

Vite copies `public/robots.txt` and `public/sitemap.xml` to the build output; existing static files are served before the SPA fallback.

## Supporting Documentation

- [Local Setup and Configuration](docs/SETUP.md)
- [Medication Lists Technical Guide](docs/MEDICATION_LISTS.md)
- [Medication Lists Report Addendum](docs/MEDICATION_LISTS_REPORT_ADDENDUM.md)
- [Frontend repository](https://github.com/Joe-V/pharmawell-frontend)

The separate university report will contain any contributor roster, requirements matrix, testing report, or demo guide.
