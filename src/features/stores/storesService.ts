import { supabase } from '@lib/supabase';
import type { Store } from '@/types/store';

export async function listStores(): Promise<Store[]> {
  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .order('name', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Store[];
}
