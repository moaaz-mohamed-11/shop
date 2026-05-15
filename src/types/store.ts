export interface Store {
  id: string;
  name: string;
  address: string;
  city: string | null;
  country: string | null;
  lat: number;
  lng: number;
  phone: string | null;
  hours: string | null;
  created_at: string;
}
