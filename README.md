# Expo Shop

Expo Shop is a mobile shopping app built with Expo, React Native, TypeScript, Redux Toolkit, and Supabase.

The goal of this project is simple: make a realistic shop app that feels like a real product, not just a demo screen. You can sign in, browse products, add items to cart, save favorites, place orders, scan barcodes, view nearby stores, export receipts, and switch theme or locale.

## What this app includes

- Email authentication with Supabase
- Product browsing with categories and product details
- Cart and wishlist
- Checkout and order history
- Product image upload
- Barcode and QR scanning
- Push notifications
- Store locator with maps
- Offline-friendly product caching
- PDF receipt export
- Dark mode and locale-aware pricing

## Tech used

- Expo SDK 54
- React Native 0.81
- React 19
- TypeScript
- Redux Toolkit
- React Native Paper
- Supabase

## Before you run it

Make sure you have:

- Node.js 20 or newer
- npm
- A Supabase project
- Expo Go on your phone, or an Android emulator / iOS simulator setup

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file from `.env.example` and add your Supabase keys:

```env
EXPO_PUBLIC_SUPABASE_URL=your-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

3. In Supabase, run the SQL files in `supabase/migrations` in order.

4. After that, run `supabase/seed/products.sql` to add sample products.

5. If you are testing sign-up locally, it helps to turn off email confirmation in Supabase Auth during development.

## Run the app

```bash
npm start
```

You can also use:

```bash
npm run android
npm run ios
npm run web
```

## A few notes

- This project uses Expo's managed workflow.
- Supabase is used for auth, database, storage, and realtime features.
- Some features need device permissions, like camera, photos, location, and notifications.
- If you are on Windows and want to test iOS, the easiest path is Expo Go on a real iPhone.

## Environment variables

This project expects:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

