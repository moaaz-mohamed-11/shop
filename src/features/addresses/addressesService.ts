import { supabase } from '@lib/supabase';
import type { AddressInput, SavedAddress } from '@/types/address';

export async function listAddresses(): Promise<SavedAddress[]> {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as SavedAddress[];
}

export async function createAddress(input: AddressInput): Promise<SavedAddress> {
  const { data: userRes } = await supabase.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) throw new Error('Sign in to save an address.');

  // If this row will be the default, clear any existing default first.
  if (input.is_default) {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId).eq('is_default', true);
  }

  const { data, error } = await supabase
    .from('addresses')
    .insert({ ...input, user_id: userId })
    .select('*')
    .single();
  if (error) throw error;
  return data as SavedAddress;
}

export async function updateAddress(id: string, input: AddressInput): Promise<SavedAddress> {
  const { data: userRes } = await supabase.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) throw new Error('Sign in required.');

  if (input.is_default) {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId)
      .eq('is_default', true)
      .neq('id', id);
  }

  const { data, error } = await supabase
    .from('addresses')
    .update(input)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as SavedAddress;
}

export async function deleteAddress(id: string): Promise<void> {
  const { error } = await supabase.from('addresses').delete().eq('id', id);
  if (error) throw error;
}

export async function setDefaultAddress(id: string): Promise<void> {
  const { data: userRes } = await supabase.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) throw new Error('Sign in required.');

  await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId).eq('is_default', true);
  const { error } = await supabase.from('addresses').update({ is_default: true }).eq('id', id);
  if (error) throw error;
}
