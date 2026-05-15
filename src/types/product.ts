export interface Category {
  id: string;
  name: string;
  icon: string | null;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  currency: string;
  category_id: string | null;
  image_url: string | null;
  barcode: string | null;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
