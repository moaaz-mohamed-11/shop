import * as FileSystem from 'expo-file-system/legacy';
import type { Product } from '@/types/product';

const PRODUCTS_LIST_KEY = (categoryId: string | null) =>
  categoryId ? `products_${categoryId}.json` : 'products_all.json';
const PRODUCT_KEY = (id: string) => `product_${id}.json`;
const RECENT_KEY = 'recently_viewed.json';
const RECENT_MAX = 20;

const cacheDir = (FileSystem as unknown as { cacheDirectory?: string }).cacheDirectory;

function uri(name: string): string | null {
  if (!cacheDir) return null;
  return `${cacheDir}${name}`;
}

async function readJson<T>(name: string): Promise<T | null> {
  const path = uri(name);
  if (!path) return null;
  try {
    const info = await FileSystem.getInfoAsync(path);
    if (!info.exists) return null;
    const text = await FileSystem.readAsStringAsync(path);
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function writeJson(name: string, value: unknown): Promise<void> {
  const path = uri(name);
  if (!path) return;
  try {
    await FileSystem.writeAsStringAsync(path, JSON.stringify(value));
  } catch {
    // Best-effort cache; swallow write errors.
  }
}

export const offlineCache = {
  async writeProductList(categoryId: string | null, items: Product[]) {
    await writeJson(PRODUCTS_LIST_KEY(categoryId), { items, savedAt: Date.now() });
  },

  async readProductList(categoryId: string | null): Promise<{ items: Product[]; savedAt: number } | null> {
    return readJson<{ items: Product[]; savedAt: number }>(PRODUCTS_LIST_KEY(categoryId));
  },

  async writeProduct(product: Product) {
    await writeJson(PRODUCT_KEY(product.id), product);
  },

  async readProduct(id: string): Promise<Product | null> {
    return readJson<Product>(PRODUCT_KEY(id));
  },

  async addRecentlyViewed(product: Product) {
    const existing = (await readJson<Product[]>(RECENT_KEY)) ?? [];
    const next = [product, ...existing.filter((p) => p.id !== product.id)].slice(0, RECENT_MAX);
    await writeJson(RECENT_KEY, next);
  },

  async getRecentlyViewed(): Promise<Product[]> {
    return (await readJson<Product[]>(RECENT_KEY)) ?? [];
  },

  async clearAll() {
    if (!cacheDir) return;
    try {
      const dir = await FileSystem.readDirectoryAsync(cacheDir);
      await Promise.all(
        dir
          .filter((f) => f.endsWith('.json'))
          .map((f) => FileSystem.deleteAsync(`${cacheDir}${f}`, { idempotent: true })),
      );
    } catch {
      // ignore
    }
  },
};
