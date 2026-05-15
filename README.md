# expo-shop

A production-shaped e-commerce mobile app built with React Native (Expo SDK 54), Supabase, Redux Toolkit, and React Native Paper. 19 features across auth, catalog, cart, checkout, push, location, offline, realtime, locale, and theming.

---

## Table of contents

1. [Tech stack — and why](#tech-stack--and-why)
2. [Project layout](#project-layout)
3. [Prerequisites](#prerequisites)
4. [Setup](#setup)
5. [Running the app](#running-the-app)
6. [Database setup](#database-setup)
7. [Feature list](#feature-list)
8. [Architecture decisions](#architecture-decisions)
9. [Claude Code integration](#claude-code-integration)
10. [Manual setup for advanced features](#manual-setup-for-advanced-features)
11. [Testing on iOS from Windows](#testing-on-ios-from-windows)
12. [Troubleshooting](#troubleshooting)

---

## Tech stack

### Runtime & language

| Library | Version | Why this and not something else |
|---|---|---|
| **Expo SDK** | `~54` | Managed workflow gets you over-the-air updates, EAS build, native module versioning, and a unified API for camera/notifications/file-system without touching Xcode/Gradle. New Architecture is enabled (`newArchEnabled: true`). |
| **React Native** | `0.81.5` | Pinned by the SDK. |
| **React** | `19.1.0` | Pinned by the SDK. |
| **TypeScript** | `~5.9` | `strict: true`. Path aliases configured in both `tsconfig.json` and `babel.config.js` so refactors don't break either tool. |

### UI

| Library |
|---|---|
| **react-native-paper** | Material Design 3 components out of the box (`Text`, `Button`, `Card`, `TextInput`, `List`, `Snackbar`, `Dialog`, `Chip`, `SegmentedButtons`, …). Avoids hand-rolling a design system. Themed via `MD3LightTheme` / `MD3DarkTheme` and a small custom palette in `src/theme/`. |
| **react-native-vector-icons** | Required peer for Paper's `Icon` source strings (`heart`, `cart-plus`, `barcode-scan`, …). |
| **react-native-safe-area-context** | Safe-area insets on devices with notches / Dynamic Island. |
| **react-native-gesture-handler** | Required by React Navigation v7 for iOS swipe-back gestures and various Paper interactions. |
| **react-native-reanimated** + **react-native-worklets** | UI-thread animations (heart-pop on `ProductCard`, fade-ins on `HomeScreen`, pulsing skeleton loaders). The worklets plugin is registered in `babel.config.js`. |
| **react-native-screens** | Native screen primitives so React Navigation pushes a real `UIViewController` / Android `Fragment` instead of plain views — better memory and gesture behavior. |

### State & persistence

| Library | 
|---|---|
| **@reduxjs/toolkit** | Boilerplate-free reducers via `createSlice`, built-in Immer, opinionated defaults. Picked over Zustand/Jotai because the user explicitly requested Redux Toolkit and because some app state (cart, wishlist, locale, theme) genuinely benefits from a single store with selectors and devtools. |
| **react-redux** | Bindings + typed `useAppDispatch` / `useAppSelector` hooks in `src/store/hooks.ts`. |
| **redux-persist** | Persists the **whitelisted** slices (`cart`, `theme`, `wishlist`, `locale`) across launches. Server-fetched data (products, orders) is **not** persisted — it's re-fetched. |
| **@react-native-async-storage/async-storage** | Backing store for redux-persist and Supabase auth tokens. |
| **expo-secure-store** | Available for sensitive secrets (API keys per-user, etc.). The Supabase client uses `AsyncStorage` for sessions because secure-store has size limits that conflict with refresh-token storage. |

### Backend (Supabase)

| Library |
|---|---|
| **@supabase/supabase-js** | Single SDK for Postgres, Auth, Storage, and Realtime. `src/lib/supabase.ts` configures the client with the AsyncStorage adapter and `autoRefreshToken: true`. |
| **react-native-url-polyfill** | Supabase relies on the `URL` global; React Native doesn't ship a complete `URL` implementation. Imported once in `src/lib/supabase.ts`. |

### Navigation

| Library |
|---|---|
| **@react-navigation/native** | Industry-standard navigator. v7 brings typed-routes-by-default. |
| **@react-navigation/native-stack** | Native stack (uses `UINavigationController` / `Fragment` push transitions) — better feel and back-gesture than the JS stack. |
| **@react-navigation/bottom-tabs** | The four-tab main shell (`Home`, `Products`, `Cart`, `Profile`). |
| **@react-navigation/drawer** | Reserved for future use. Installed but no current entry point. |

### Native APIs (Expo modules)

Each is requested only at the moment of use, with a friendly fallback when permission is denied (see `.claude/skills/expo-permission`).

| Library | Used in |
|---|---|
| **expo-image-picker** | Feature 3 — Product image upload (gallery + camera capture). |
| **expo-camera** | Feature 4 — Barcode/QR scanner. Replaces the deprecated `expo-barcode-scanner` in SDK 54+. |
| **expo-notifications** + **expo-device** + **expo-constants** | Feature 6 — Push notifications, EAS push token, device-vs-simulator gate. |
| **expo-location** + **react-native-maps** | Feature 7 — Store locator map. |
| **expo-file-system** (legacy import) | Feature 8 — Offline cache (`cacheDirectory` JSON files). Imported from `expo-file-system/legacy` to silence the SDK 54 deprecation warning while keeping the same API. |
| **expo-print** + **expo-sharing** | Feature 9 — PDF receipt rendered from HTML, shared via system share-sheet. |
| **expo-battery** | Feature 12 — Battery-aware sync gating. |
| **expo-haptics** | Feature 15 — Tactile feedback (consolidated through `src/utils/haptics.ts`). |
| **expo-linking** | Feature 16 — Deep linking prefixes / URL building. |
| **expo-localization** | Feature 18 — Auto-detect device locale + currency on app start. |

### Build tooling

| Library |
|---|---|
| **babel-preset-expo** | Required when you add a custom `babel.config.js`. Without it Metro can't resolve preset-env transforms. |
| **babel-plugin-module-resolver** | Resolves `@features/*`, `@screens/*`, etc., at babel/Metro time so they match the TypeScript paths. |

---

## Project layout

```
expo-shop/
├── App.tsx                      # Root component: Providers + NavigationContainer + theme
├── index.ts                     # Expo entry point — registerRootComponent(App)
├── app.json                     # Expo config: scheme, plugins, permissions, EAS extra
├── babel.config.js              # babel-preset-expo + module-resolver + worklets plugin
├── tsconfig.json                # strict TS + @ path aliases
├── .env.example                 # Template for Supabase credentials
│
├── supabase/
│   ├── migrations/              # Timestamped SQL migrations (run in order in SQL Editor)
│   │   ├── 202605070001_auth_profiles.sql
│   │   ├── 202605070002_catalog.sql
│   │   ├── 202605070003_stores.sql
│   │   ├── 202605070004_orders.sql
│   │   ├── 202605070005_wishlists.sql
│   │   ├── 202605080001_addresses.sql
│   │   └── 202605080002_product_discounts.sql
│   └── seed/
│       └── products.sql         # 35 sample products across 5 categories
│
├── assets/                      # App icon, splash, adaptive icon
│
└── src/
    ├── lib/                     # Singletons used everywhere
    │   ├── supabase.ts          # Supabase client (AsyncStorage adapter, autoRefresh)
    │   └── env.ts               # EXPO_PUBLIC_* readers with warning fallback
    │
    ├── store/                   # Redux store
    │   ├── index.ts             # configureStore + persistReducer (whitelist 4 slices)
    │   └── hooks.ts             # Typed useAppDispatch / useAppSelector
    │
    ├── theme/
    │   └── index.ts             # MD3 light + dark Paper themes with brand palette
    │
    ├── navigation/              # All routing lives here
    │   ├── RootNavigator.tsx    # Auth ↔ Main switch + global session + sync hooks
    │   ├── AuthStack.tsx        # Login / Register / ForgotPassword
    │   ├── MainTabs.tsx         # Home / Products / Cart / Profile + cart badge
    │   ├── types.ts             # All route param lists (typed end-to-end)
    │   ├── linking.ts           # Deep-link prefixes + per-screen URL templates
    │   └── navigationRef.ts     # createNavigationContainerRef + safeNavigate helper
    │
    ├── features/                # Domain modules — each owns service + slice + hooks + components
    │   ├── auth/
    │   │   ├── authSlice.ts
    │   │   └── authService.ts   # signIn / signUp / signOut + friendly error mapping
    │   ├── products/
    │   │   ├── productsService.ts        # listProducts / getProduct / findByBarcode / featured / deals
    │   │   ├── useProducts.ts            # paginated + cache fallback + realtime in-place updates
    │   │   ├── useCategories.ts
    │   │   ├── useProductsRealtime.ts    # postgres_changes subscription, gated by useShouldSync
    │   │   └── components/
    │   │       ├── ProductCard.tsx
    │   │       └── CategoryChips.tsx
    │   ├── cart/
    │   │   └── cartSlice.ts     # Stock-aware addItem/setQuantity, persisted
    │   ├── orders/
    │   │   ├── ordersService.ts # placeOrder via RPC + listOrders + getOrder
    │   │   ├── useOrders.ts     # paginated history
    │   │   ├── useOrder.ts      # single order detail
    │   │   └── statusMeta.ts    # ORDER_FLOW + STATUS_META (icons + colors)
    │   ├── wishlist/
    │   │   ├── wishlistSlice.ts
    │   │   ├── wishlistService.ts
    │   │   ├── useWishlistSync.ts        # On sign-in, hydrate local from server
    │   │   └── useWishlistToggle.ts      # Optimistic + best-effort remote
    │   ├── addresses/
    │   │   ├── addressesService.ts
    │   │   ├── useAddresses.ts
    │   │   └── AddressForm.tsx
    │   ├── productImages/
    │   │   ├── productImagesService.ts   # Pick + upload to Storage + write image_url
    │   │   └── useProductImageUpload.ts
    │   ├── stores/
    │   │   ├── storesService.ts
    │   │   └── useStores.ts
    │   ├── notifications/
    │   │   └── useRegisterPushToken.ts   # Once per signed-in session
    │   ├── locale/
    │   │   ├── localeSlice.ts
    │   │   └── useLocaleAutoDetect.ts
    │   ├── theme/
    │   │   └── themeSlice.ts
    │   └── receipts/
    │       └── receiptsService.ts        # renderReceiptHtml + exportReceiptPdf
    │
    ├── screens/                 # Cross-feature screens
    │   ├── Auth/                # LoginScreen, RegisterScreen, ForgotPasswordScreen
    │   ├── Main/                # HomeScreen (rich landing with hero/deals/categories)
    │   ├── Products/            # ProductsScreen (grid + chips + FAB), ProductDetailScreen
    │   ├── Cart/                # CartScreen
    │   ├── Wishlist/            # WishlistScreen
    │   ├── Orders/              # OrderHistoryScreen, OrderDetailScreen (with timeline)
    │   ├── Checkout/            # CheckoutScreen, OrderConfirmationScreen
    │   ├── Addresses/           # AddressesScreen
    │   ├── Stores/              # StoreLocatorScreen (MapView + markers)
    │   ├── Scanner/             # ScannerScreen (CameraView + barcodes/QR)
    │   ├── Profile/             # ProfileScreen (push toggle, sign out)
    │   └── Settings/            # SettingsScreen (theme + locale + currency)
    │
    ├── components/
    │   └── common/
    │       ├── LowBatteryBanner.tsx      # Subtle banner when sync is paused
    │       └── ProductGridSkeleton.tsx   # Reanimated pulsing skeleton
    │
    ├── hooks/                   # App-wide hooks
    │   ├── useBatteryStatus.ts  # level / state / Low Power Mode (live)
    │   ├── useShouldSync.ts     # Gate for non-essential background work
    │   ├── useUserLocation.ts   # Foreground permission + balanced-accuracy fix
    │   └── useFormatPrice.ts    # Locale-aware Intl currency formatter
    │
    ├── services/                # App-wide services that touch native APIs
    │   ├── notifications.ts     # Handler + token + channel + tap routing
    │   └── offlineCache.ts      # JSON cache (products, recently viewed) on disk
    │
    ├── utils/                   # Pure helpers (no React)
    │   ├── format.ts            # formatPrice (Intl.NumberFormat)
    │   ├── validation.ts        # validateEmail / validatePassword
    │   └── haptics.ts           # No-throw wrapper around expo-haptics
    │
    ├── types/                   # Shared TS types
    │   ├── product.ts
    │   ├── order.ts
    │   ├── address.ts
    │   └── store.ts
    │
    ├── constants/               # Reserved (currently empty)
    └── i18n/                    # Reserved for translation files
```

---

## Prerequisites

- **Node.js** ≥ 20 (we develop on 22.19)
- **npm** 10+ (or pnpm/yarn — npm is what's pinned via `package-lock.json`)
- A **Supabase project** (free tier is enough)
- For iOS testing without a Mac: **Expo Go** on your iPhone, or an **EAS account** for development builds
- For Android: a working emulator (Android Studio) or a physical Android device with developer mode


## Database setup

Run these in the **Supabase SQL Editor** in order. Each migration is idempotent (re-running is safe).

| Order | File | Adds |
|---|---|---|
| 1 | `supabase/migrations/202605070001_auth_profiles.sql` | `profiles` table + auto-create trigger on signup |
| 2 | `supabase/migrations/202605070002_catalog.sql` | `categories` + `products` + Storage bucket + Realtime publication + 5 seed categories |
| 3 | `supabase/migrations/202605070003_stores.sql` | `stores` table + 5 seed locations |
| 4 | `supabase/migrations/202605070004_orders.sql` | `orders` + `order_items` + transactional `place_order` RPC |
| 5 | `supabase/migrations/202605070005_wishlists.sql` | `wishlists` (composite PK + RLS) |
| 6 | `supabase/migrations/202605080001_addresses.sql` | `addresses` (one-default-per-user partial unique index) |
| 7 | `supabase/migrations/202605080002_product_discounts.sql` | Adds `compare_at_price` column + flags 7 products on sale |
| 8 | `supabase/seed/products.sql` | 35 sample products with stable picsum.photos images |

When Supabase Studio asks "Run without RLS / Run and enable RLS" on table-creating migrations, **always pick "Run and enable RLS"** — our migrations explicitly enable RLS + add policies anyway, so this is just a defensive default.

After all migrations run, in **Authentication → Providers → Email** turn off **"Confirm email"** while developing, otherwise sign-up bounces you to the email-confirmation flow before you have a session.

---

## Feature list

| # | Feature | Highlights |
|---|---|---|
| 1 | User Authentication | Supabase Auth + friendly error mapping + auto profile creation |
| 2 | Product Listing | Paginated grid, category chips, pull-to-refresh, deep linking |
| 3 | Product Image Upload | Camera/library picker → Storage → updates `image_url` |
| 4 | Barcode Scanner | EAN/UPC/QR/Code128/39 with reticle overlay + scan-lock + haptic |
| 5 | Shopping Cart | Stock-aware quantities, persistence, tab badge, "Added" feedback |
| 6 | Push Notifications | Token registration + tap-to-route via `navigationRef` |
| 7 | Store Locator | `MapView` + 5 seeded stores + Call/Directions actions |
| 8 | Offline Browsing | JSON cache + "Offline preview" banner + recently-viewed rail |
| 9 | Receipt PDF Export | HTML template → `printToFileAsync` → system share-sheet |
| 10 | Secure Checkout | Saved-address selector + transactional `place_order` RPC + stock decrement |
| 11 | (n/a) | Slot left blank to keep numbering aligned with original spec |
| 12 | Battery-Aware Sync | `useShouldSync` gates realtime + future pollers |
| 13 | Order History | Paginated list + status timeline (pending → paid → shipped → delivered) |
| 14 | Wishlist | Optimistic local + Supabase sync, works offline |
| 15 | Haptic Feedback | Consolidated `utils/haptics.ts` across cart/scanner/checkout |
| 16 | Deep Linking | All routes mapped, cold-start handled by React Navigation |
| 17 | Realtime Stock | `postgres_changes` subscription with "Updated" flash chip |
| 18 | Localization & Currency | Auto-detect from device + manual override in Settings |
| 19 | Dark / Light Mode | System / Light / Dark + persisted theme preference |

Plus four polish passes:
- Add-to-cart snackbar with **View cart** action and "Added ✓" button morph
- Saved shipping addresses (CRUD + default + edit-mid-checkout)
- Rich Home screen (promo banner, featured carousel, deals rail, category tiles)
- Heart-pop animation, fade-in entries, shimmering skeleton loaders


## Architecture decisions

### Server data is not persisted

`redux-persist` whitelist contains only `cart`, `theme`, `wishlist`, `locale` — local-only state. Products, orders, stores, addresses are **always re-fetched** so we don't accidentally render stale stock counts or removed items. Offline preview is opt-in via `services/offlineCache.ts`.

### Service → Hook → Screen layering

Every feature follows this:
- `*Service.ts` — pure async functions calling Supabase. No React. **Throws** on error so callers can `try/catch` instead of inspecting `{ data, error }`.
- `use*.ts` — combines service calls with React state (and Redux when needed). Owns loading / refreshing / error semantics.
- Screens consume the hook. No direct Supabase calls in screens.

This keeps Supabase migration paths open (e.g. switching to a different backend) and keeps the React tree free of imperative network code.

### Place-order is a single RPC

`place_order(p_items, p_address, p_payment_method)` is a Postgres function (`security definer`). It validates auth, locks each product (`for update`), checks stock, computes the total **from server prices** (never trusts the client), inserts the order + lines, and decrements stock — all in one transaction. The `orders` table has no direct insert policy by design; this keeps the API surface small and prevents stock-validation bypass.

### RLS is mandatory

Every user-touching table has `enable row level security` + at least one policy. Storage buckets use bucket-scoped policies. The `feature-checklist` skill enforces this on every new feature.

### Battery-aware syncing

`useShouldSync()` returns `false` when the device is below 15% battery without charging, or in iOS Low Power Mode. Realtime subscriptions consult this. User-initiated work (pull-to-refresh, navigation) deliberately ignores it — only background/opportunistic syncs are gated.

### Navigation outside the React tree

`navigationRef` is exposed via `createNavigationContainerRef` so push-notification taps and deep links can route without a `useNavigation` context. `safeNavigate` guards against ref-not-ready and unknown routes.

