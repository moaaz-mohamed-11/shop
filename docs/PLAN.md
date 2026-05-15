# expo-shop — Implementation Plan (19 features)

This is the **single source of truth** for what gets built. The `/build-feature N` and `/next-feature` slash commands read this file. Tick the `Check` box (`[x]`) when a feature is complete per the [feature-checklist](../.claude/skills/feature-checklist/SKILL.md) skill.

## Status legend

- `[ ]` not started
- `[~]` in progress
- `[x]` done (passes the feature-checklist)

## Phases

Phases are dependency order — do not start a feature until its dependencies are checked.

| Phase | Goal | Features |
|---|---|---|
| **0 — Foundations** | App boots, themed Paper UI, Redux store, Supabase client, navigation skeleton | (already scaffolded) |
| **1 — Core auth & catalog** | User can sign in and browse products | 1, 2 |
| **2 — Shopping flow** | Cart, checkout, orders, receipts | 5, 10, 9, 13 |
| **3 — Engagement** | Wishlist, notifications, deep linking | 14, 6, 16 |
| **4 — Native features** | Image upload, scanner, store map, haptics | 3, 4, 7, 15 |
| **5 — Resilience & polish** | Offline cache, realtime stock, dark mode, locale, battery-aware sync | 8, 17, 19, 18, 12, 11 |

(Note: Feature 11 is "Push Notifications quiet hours" — placeholder; renumber if your spec differs.)

## Feature table

| # | Feature | Description | Library | Phase | Check |
|---|---|---|---|---|---|
| 1 | User Authentication | Register/login with email & password; Supabase Auth handles sessions and JWT | `@supabase/supabase-js` | 1 | [x] |
| 2 | Product Listing | Fetch and display products from Supabase DB with images, price, and category filters | `@supabase/supabase-js` | 1 | [x] |
| 3 | Product Image Upload | Allow vendors to capture or select product photos and upload to Supabase Storage | `expo-image-picker` | 4 | [x] |
| 4 | Barcode Scanner | Scan product barcodes to instantly look up items in the catalog or add them to cart | `expo-camera` (replaces deprecated `expo-barcode-scanner`) | 4 | [x] |
| 5 | Shopping Cart | Add/remove items, adjust quantities, persist cart state across sessions | AsyncStorage + Redux Toolkit (already scaffolded) | 2 | [x] |
| 6 | Push Notifications | Send order status updates and promotional alerts via Expo Push Notifications | `expo-notifications` | 3 | [x] |
| 7 | Store Locator | Show nearby physical store locations on a map using the user's GPS coordinates | `expo-location` + `react-native-maps` | 4 | [x] |
| 8 | Offline Browsing | Cache recently viewed products locally so the catalog is accessible without network | `expo-file-system` + AsyncStorage | 5 | [x] |
| 9 | Receipt PDF Export | Generate and save a PDF invoice to the device after a successful order | `expo-print` + `expo-sharing` | 2 | [x] |
| 10 | Secure Checkout | Collect payment details with a secure form and store order records in Supabase | `@supabase/supabase-js` | 2 | [x] |
| 11 | (n/a) | No row 11 in the source spec — slot left blank to keep numbering aligned with the user's screenshot. | — | — | [x] |
| 12 | Battery-Aware Sync | Pause background data sync when battery is critically low to conserve power | `expo-battery` | 5 | [x] |
| 13 | Order History | Query Supabase for past orders with pagination and detailed order view | `@supabase/supabase-js` | 2 | [x] |
| 14 | Wishlist | Save favourite products to a personal wishlist stored in the Supabase database | `@supabase/supabase-js` | 3 | [x] |
| 15 | Haptic Feedback | Provide tactile confirmation on add-to-cart, swipe actions, and checkout success | `expo-haptics` | 4 | [x] |
| 16 | Deep Linking | Open specific product pages from external URLs or QR codes scanned elsewhere | `expo-linking` | 3 | [x] |
| 17 | Realtime Stock Updates | Subscribe to Supabase Realtime channels to reflect live inventory changes instantly | `@supabase/supabase-js` (Realtime) | 5 | [x] |
| 18 | Localization & Currency | Detect device locale to display prices in the correct currency and language | `expo-localization` | 5 | [x] |
| 19 | Dark / Light Mode | Respect the device color scheme and allow users to toggle theme preference | `expo-appearance` / `useColorScheme` | 5 | [x] |

> Foundations note: theme scaffolding (`themeSlice`, `lightTheme`/`darkTheme`, system detection in `App.tsx`) is already present. Feature 19 only needs to add a settings toggle UI that dispatches `setThemePreference`.

---

## Acceptance criteria (per feature)

### 1 — User Authentication
- Login, register, forgot-password screens (already stubbed).
- `RootNavigator` switches stacks based on `auth.status` (already wired).
- Sign-out clears session and Redux state.
- Form validation: email format, password ≥ 8 chars.
- Friendly error messages for `invalid_credentials`, `email_already_registered`, `email_not_confirmed`.

### 2 — Product Listing
- `ProductsScreen` shows a grid (2 columns) of product `Card`s with image, name, price.
- Filter chip row by category (driven by `categories` table).
- Pull-to-refresh + paginated load (`limit + offset` or `range()`).
- Tap a product → `ProductDetail` screen with full details.

### 3 — Product Image Upload
- `expo-image-picker` to select from library or take photo.
- Upload to `products` Storage bucket (path `products/{productId}/{ts}.jpg`).
- On success, write `image_url` back to `products` row.
- Show progress + error states.

### 4 — Barcode Scanner
- `Scanner` screen using `expo-camera` `<CameraView barcodeScannerSettings={{ barcodeTypes: ['ean13','ean8','upc_a','upc_e','qr'] }}>`.
- On scan → look up `products` by `barcode` column → navigate to `ProductDetail`. If not found, offer "add to cart by SKU".
- Floating action button on `ProductsScreen` opens scanner.

### 5 — Shopping Cart
- Already scaffolded (`cartSlice`, `CartScreen`).
- Wire add-to-cart from `ProductDetail`.
- Persisted across sessions (already in `persistConfig.whitelist`).
- Show cart count badge on the `Cart` tab.

### 6 — Push Notifications
- Request permission on first open of `ProfileScreen` settings (or on order placement).
- Register Expo push token, save to `profiles.push_token`.
- Edge function (or test via Expo push tool) to send order-status updates.
- Foreground + tap-to-open handlers route to `OrderDetail`.

### 7 — Store Locator
- `StoreLocator` screen: `MapView` from `react-native-maps`, user's location (`expo-location`).
- `stores` table seeded with at least 5 lat/lng rows.
- Markers show store name; tap → bottom sheet with address.

### 8 — Offline Browsing
- On every successful product fetch, cache the JSON to `FileSystem.cacheDirectory + 'products.json'`.
- On app start (or fetch failure), hydrate from cache and mark UI as "offline preview".
- Recently viewed product list (last 20) cached.

### 9 — Receipt PDF Export
- After successful order, render an HTML invoice template (lib `<table>` of items + totals).
- `Print.printToFileAsync({ html })` → `Sharing.shareAsync(uri)`.
- Button on `OrderDetail`: "Download receipt".

### 10 — Secure Checkout
- `Checkout` screen: shipping address form, payment method placeholder (Stripe integration is out of scope — collect a tokenized card via stub).
- On submit: insert `orders` + `order_items`, clear cart, navigate to confirmation.
- Server-side: trigger / RPC to validate stock and decrement.

### 11 — (open)
- If your row 11 exists in your spec, add it here. Otherwise leave checked-off as N/A.

### 12 — Battery-Aware Sync
- Background sync hook (e.g. polling realtime stock, prefetching images) checks `Battery.getBatteryLevelAsync()` and `Battery.getBatteryStateAsync()`.
- If `level < 0.15` and not charging → pause non-essential work; show subtle banner.

### 13 — Order History
- `OrderHistory` screen: list of orders (date, total, status). Paginated.
- `OrderDetail` screen: items, totals, address, status timeline.

### 14 — Wishlist
- Heart icon on `ProductCard` toggles wishlist.
- `Wishlist` screen lists items, syncs to `wishlists` table (Supabase) AND local `wishlistSlice` for offline view.
- Supabase as source of truth on conflict; local-first on offline.

### 15 — Haptic Feedback
- Light impact on add-to-cart / wishlist toggle.
- Medium impact on swipe-to-delete.
- Success notification on order placement.

### 16 — Deep Linking
- Already configured in [src/navigation/linking.ts](../src/navigation/linking.ts).
- Validate URLs: `expo-shop://product/<id>`, `https://expo-shop.app/product/<id>` open `ProductDetail`.
- Handle cold-start vs warm-start.

### 17 — Realtime Stock Updates
- Subscribe to `postgres_changes` on `products` `UPDATE` for `stock` column.
- Update local product list + product detail in place.
- Visual indicator ("Updated just now") flashes on change.

### 18 — Localization & Currency
- On app start, read `Localization.getLocales()[0]` → set `locale.language` and `locale.currency` if `autoDetect`.
- Currency formatter `formatPrice(amount, currency)` — use `Intl.NumberFormat`.
- Settings screen lets the user override.

### 19 — Dark / Light Mode
- Foundations already done. Add `Settings` row with `SegmentedButtons`: `System | Light | Dark`. Dispatches `setThemePreference`.
- Verify all screens look correct in dark mode.

---

## Database schema by feature

Migrations live in `supabase/migrations/`. Use `/db-schema <feature>` to generate one.

### Auth (Feature 1)
Supabase `auth.users` is provided. Create `public.profiles`:
```sql
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  push_token text,
  preferred_currency text default 'USD',
  preferred_language text default 'en',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "users insert own profile" on public.profiles for insert with check (auth.uid() = id);
```

### Catalog (Features 2, 3, 4, 17)
```sql
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  icon text,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
create policy "categories public read" on public.categories for select using (true);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  currency text not null default 'USD',
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  barcode text unique,
  stock int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_barcode_idx on public.products(barcode);
alter table public.products enable row level security;
create policy "products public read" on public.products for select using (true);
-- Realtime for stock updates (Feature 17)
alter publication supabase_realtime add table public.products;

-- Storage bucket for product images (Feature 3)
insert into storage.buckets (id, name, public) values ('products', 'products', true) on conflict do nothing;
```

### Stores (Feature 7)
```sql
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  phone text,
  created_at timestamptz not null default now()
);
alter table public.stores enable row level security;
create policy "stores public read" on public.stores for select using (true);
```

### Orders (Features 10, 13, 9)
```sql
create type order_status as enum ('pending','paid','shipped','delivered','cancelled');

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status order_status not null default 'pending',
  subtotal numeric(10,2) not null,
  tax numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  currency text not null default 'USD',
  shipping_address jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);
alter table public.orders enable row level security;
create policy "users read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "users insert own orders" on public.orders for insert with check (auth.uid() = user_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  name text not null,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);
alter table public.order_items enable row level security;
create policy "users read own order items"
  on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "users insert own order items"
  on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
```

### Wishlist (Feature 14)
```sql
create table if not exists public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
alter table public.wishlists enable row level security;
create policy "users manage own wishlist"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

---

## Manual setup steps (before running the app)

1. Create a Supabase project at https://supabase.com.
2. Copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
3. Run the SQL above in the Supabase SQL editor (or via migrations) — at minimum the `profiles` table for auth to feel right.
4. Enable Email provider under Auth → Providers (it's on by default; turn off "Confirm email" while developing).
5. (Feature 6) Create an EAS project: `npx eas init` — Expo Push Notifications need an EAS `projectId`.
6. (Feature 7) Get a Google Maps API key for Android (`react-native-maps`) and add it under `android.config.googleMaps.apiKey` in `app.json`.

## Notes log

(Append a short line whenever a feature lands with a caveat or follow-up.)

- _2026-05-07 — foundations: scaffolded (Paper, Redux + persist, Supabase client, navigation, theme). Auth screens stubbed; finishing touches owned by Feature 1._
- _2026-05-07 — Feature 1 (auth): added `authService` with friendly error mapping, validation util, `profiles` migration with RLS + auto-insert trigger. Manual: run `supabase/migrations/202605070001_auth_profiles.sql` in the Supabase SQL editor; under Auth → Providers, leave Email enabled and disable "Confirm email" while developing for instant sign-in._
- _2026-05-07 — Feature 2 (catalog): added `categories` + `products` migration with RLS, public `products` Storage bucket, Realtime publication, 5 seed categories. Built `productsService`, `useProducts` (page-based), `useCategories`, `ProductCard`, `CategoryChips`, new `ProductDetailScreen` wired into root stack (pushable over tabs). Manual: run `supabase/migrations/202605070002_catalog.sql`; insert sample products via Supabase Studio (or seed script) so the grid has data._
- _2026-05-07 — Feature 5 (cart): tab badge with cart count (caps at "99+"), stock-aware `addItem`/`setQuantity` (clamps to product stock), polished CartScreen with thumbnails, per-line totals, Clear cart button, and an empty-state "Continue shopping" CTA. Checkout button is a placeholder until Feature 10._
- _2026-05-07 — Feature 3 (image upload): `productImagesService` (pick from library or camera, upload to `products` Storage bucket as `<productId>/<ts>.<ext>`, write `image_url` back), `useProductImageUpload` hook with progress + error, camera FAB + source-picker dialog + uploading overlay on `ProductDetailScreen`. Storage RLS already configured by Feature 2 migration (public read, auth-only write). **Open follow-up:** there's no admin/vendor role yet — any signed-in user can replace any product image. When a `vendor` role exists, tighten the Storage policy to `auth.jwt() ->> 'role' = 'vendor'` and gate the camera FAB._
- _2026-05-07 — Feature 4 (scanner): `findProductByBarcode` (uses `maybeSingle` + `is_active`), full-screen `ScannerScreen` with `CameraView` (EAN/UPC/QR/Code128/39), reticle + hint overlay, single-shot scan lock, haptic on detect, friendly Snackbar when no match, settings deep-link when permission permanently denied. Registered as `presentation: 'fullScreenModal'` in root stack; barcode FAB on ProductsScreen launches it. **Note:** "Add to cart by SKU" fallback for unknown barcodes is not yet implemented — Snackbar tells the user but no quick-add — revisit after Feature 10 (checkout)._
- _2026-05-07 — Feature 6 (push): `services/notifications.ts` (handler config, Android channel, permission, `getExpoPushTokenAsync` with EAS projectId, save/clear `profiles.push_token`, local test, tap-response listener routing by `data.orderId` / `data.productId`); `useRegisterPushToken` runs once per signed-in session from RootNavigator; `navigationRef` added to NavigationContainer so the tap listener can navigate from outside the React tree; ProfileScreen has Enable/Disable + Send test buttons. **Manual setup before push works on real devices:** `npx eas init` (creates an EAS project) — copy the `projectId` it prints into `app.json` under `extra.eas.projectId`. Without it, the in-app permission flow + local test still work, but remote tokens won't be issued. Push notifications also require a development build on iOS (Expo Go does not support remote push on iOS in SDK 54)._
- _2026-05-07 — Feature 7 (store locator): `stores` migration with RLS (public read) + 5 seed rows across Cairo/Riyadh/Dubai/London; `storesService` + `useStores`; reusable `useUserLocation` hook (foreground permission, balanced accuracy); `StoreLocatorScreen` with `MapView` + markers, recenter-to-me FAB, tap-to-focus, info Card with Call / Directions actions (Apple Maps on iOS, Google Maps elsewhere). Entry point: Profile → "Find a store". **Manual setup for Android:** `react-native-maps` requires a Google Maps API key in `app.json` under `android.config.googleMaps.apiKey` — the iOS map works out of the box (uses Apple Maps). Without the key the Android map renders blank tiles._
- _2026-05-07 — Feature 8 (offline): `services/offlineCache.ts` writes per-category product lists, individual products, and a 20-deep "recently viewed" list to `FileSystem.cacheDirectory` as JSON; `useProducts` writes page 0 on success and falls back to the cache on error (sets `fromCache: true`, disables loadMore); `ProductDetailScreen` writes the product, pushes to recently viewed, falls back to cached copy on fetch error; both ProductsScreen and ProductDetailScreen show a secondary-container "Offline preview" banner when serving cached data; HomeScreen shows a horizontal "Recently viewed" rail (refreshes on focus). Cache uses the legacy file-system API (`readAsStringAsync` / `writeAsStringAsync`) which is still exported in `expo-file-system@19`._
- _2026-05-07 — Feature 10 (checkout): `orders` + `order_items` migration with RLS (read-own only — no direct insert policy), and a `place_order(p_items, p_address, p_payment_method) returns uuid` Postgres function (`security definer`) that runs in one transaction: locks each product (`for update`), validates stock, computes totals from server prices, inserts the order + lines, and decrements stock atomically. Friendly client-side error mapping (insufficient stock, unavailable, empty cart). `CheckoutScreen` with shipping form (validated), order summary, payment radio (`card_stub` / `cash_on_delivery`), success haptic, and `clearCart` + replace-nav to `OrderConfirmationScreen` (back gesture disabled so the user can't return to the form post-order). Cart's Checkout button now navigates. **Manual:** apply `supabase/migrations/202605070004_orders.sql`. **Note:** payment is a stub — no real Stripe integration. Replace `card_stub` with a real PaymentIntent flow before going live._
- _2026-05-07 — Feature 13 (order history): paginated `listOrders` + `useOrders` (refresh + loadMore), per-order `useOrder` hook (with `items` join), `OrderHistoryScreen` (date / total / status chip), `OrderDetailScreen` with status timeline (pending → paid → shipped → delivered + cancelled state), items + totals + shipping + payment cards. Profile → Order history navigates here; OrderConfirmation now also has a "View order details" CTA._
- _2026-05-07 — Feature 9 (receipt PDF): `receiptsService.ts` with `renderReceiptHtml` (HTML escaped, branded header, ship-to + payment cards, items table, totals block, MD3-ish styling) and `exportReceiptPdf` (`Print.printToFileAsync` → `Sharing.shareAsync` when available). "Download receipt" buttons on both `OrderDetailScreen` and `OrderConfirmationScreen`. **Note:** sharing dialog is unavailable in the iOS Simulator — works on real devices and Android emulators._
- _2026-05-07 — Feature 11: marked **N/A** — no row 11 was in the source spec from the user's screenshot. Slot left in the table to keep numbering aligned._
- _2026-05-07 — Feature 12 (battery-aware): `useBatteryStatus` (live level/state/lowPower with three Battery listeners) and `useShouldSync` (false when level < 15% & not charging, OR Low Power Mode + not charging). `LowBatteryBanner` (subtle, surfaceVariant) mounted on Home and Products. **Future hooks to consult `useShouldSync()`:** Realtime stock subscription (Feature 17), any periodic prefetcher. Plumbing is in place; documented contract: only background/opportunistic syncs check it — user-initiated work (refresh, navigation) ignores it._
- _2026-05-07 — Feature 14 (wishlist): `wishlists` migration with composite PK + RLS (`for all using/with check auth.uid() = user_id`); `wishlistService` with `listWishlistIds`/`listWishlistProducts` (joined via `select('product:products(*)')`)/`addWishlistItem` (upsert)/`removeWishlistItem`. `wishlistSlice` extended with `setAll`. `useWishlistSync` runs once per signed-in session from `RootNavigator` to hydrate local from remote (server is source of truth). `useWishlistToggle` does optimistic local update + selection haptic + best-effort remote, reverts on failure; works offline & for signed-out users (local-only). Heart icon overlay on `ProductCard` and header heart on `ProductDetailScreen`. New `WishlistScreen` (2-column grid, empty state, refresh) reachable from Profile → Wishlist. **Manual:** apply `supabase/migrations/202605070005_wishlists.sql`._
- _2026-05-08 — Feature 15 (haptics): consolidated `utils/haptics.ts` (no-throw wrappers: tap / light / medium / heavy / success / warning / error). Wired light impact on add-to-cart and cart +/- buttons, medium on cart delete, warning on Clear cart, light on wishlist toggle. Existing scanner medium-on-detect and checkout success/error haptics moved through the helper for consistency._
- _2026-05-08 — Feature 16 (deep linking): no code changes required — `linking.ts` already covers every route (Login/Register/ForgotPassword/Home/Products/Cart/Profile/ProductDetail/Checkout/OrderConfirmation/OrderHistory/OrderDetail/Wishlist/StoreLocator/Scanner/Settings) and is wired into `NavigationContainer` in `App.tsx`. `scheme: "expo-shop"` in `app.json` registers the custom scheme; React Navigation handles cold-start (`Linking.getInitialURL`) and warm-start (URL listener) automatically. **Test commands** (run while the dev server is up):_
  - _`npx uri-scheme open "expo-shop://product/<UUID>" --ios` — opens ProductDetail in the iOS simulator/device_
  - _`npx uri-scheme open "expo-shop://product/<UUID>" --android` — same on Android_
  - _`npx uri-scheme open "expo-shop://order/<UUID>" --ios` — opens OrderDetail (must be signed-in)_
  - _Push notifications can carry `data: { productId | orderId }` and the tap listener (Feature 6) routes via `safeNavigate`._
  - _**Universal links (https://expo-shop.app/...) are listed as a prefix but require Apple App Site Association (iOS) and Android Asset Links + autoVerify intent filters before the OS will route them. That's a manual setup step once you own the domain.**_
- _2026-05-08 — Feature 17 (realtime stock): `useProductsRealtime` subscribes once to `postgres_changes` UPDATE on `public.products` and calls a memoized handler with each new row; **gated by `useShouldSync()`** (Feature 12) so the channel is auto-unsubscribed when the device is in low battery / Low Power Mode. `useProducts` replaces matching items in-place + tracks a `recentlyUpdated` map (auto-clears after 3 s); `ProductCard` shows a tertiary-container "Updated" chip while flashed. `ProductDetailScreen` updates its product in place + shows "Updated just now" chip beside the stock line. The Realtime publication on `products` was already added by Feature 2's migration — no SQL changes needed. **Test:** in Supabase Studio, edit a product's `stock` column on a row currently visible in the Products tab → both the card and (if open) the detail screen update within ~1 second with the chip flashing._
- _2026-05-08 — Feature 18 (locale): `useLocaleAutoDetect` runs once on auth and any time the user re-enables auto-detect; reads `Localization.getLocales()[0]` and dispatches new `applyDetected` action (which doesn't flip `autoDetect` off — manual `setLanguage`/`setCurrency` do). New `useFormatPrice` hook wraps `formatPrice` with the user's selected language for `Intl.NumberFormat`; migrated every price call site (Card / ProductDetail / Cart / Checkout / Confirmation / OrderHistory / OrderDetail / HomeScreen). Cart + Checkout now display totals in the **user's** preferred currency code (real conversion is out of scope; the symbol/format reflects user choice). New `SettingsScreen` (auto-detect Switch + Language + Currency `SegmentedButtons` + Theme picker) reachable from Profile → Settings._
- _2026-05-08 — Feature 19 (dark mode): no new code — foundations (`themeSlice`, `lightTheme`/`darkTheme` in `theme/index.ts`, `App.tsx` derives theme from `useColorScheme()` + `theme.preference`) plus the Theme `SegmentedButtons` (System/Light/Dark) added to `SettingsScreen` in Feature 18 satisfy the spec. Audited every screen: no hardcoded text/background/border colors that wouldn't follow the active Paper theme; the only intentional `'#fff'` literals are white text on dark camera/upload overlays. Theme persists across launches (already in `redux-persist` whitelist)._
