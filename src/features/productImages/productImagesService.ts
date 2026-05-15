import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { decode as decodeBase64 } from 'base64-arraybuffer';
import { supabase } from '@lib/supabase';

export interface PickedImage {
  uri: string;
  mimeType: string;
  width: number;
  height: number;
}

const DEFAULT_PICK_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.85,
};

function toPicked(asset: ImagePicker.ImagePickerAsset): PickedImage {
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'image/jpeg',
    width: asset.width,
    height: asset.height,
  };
}

export async function pickFromLibrary(): Promise<PickedImage | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('Photo library permission denied.');
  const res = await ImagePicker.launchImageLibraryAsync(DEFAULT_PICK_OPTIONS);
  if (res.canceled || !res.assets[0]) return null;
  return toPicked(res.assets[0]);
}

export async function captureWithCamera(): Promise<PickedImage | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) throw new Error('Camera permission denied.');
  const res = await ImagePicker.launchCameraAsync(DEFAULT_PICK_OPTIONS);
  if (res.canceled || !res.assets[0]) return null;
  return toPicked(res.assets[0]);
}

function extFromMime(mime: string): string {
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('heic') || mime.includes('heif')) return 'heic';
  return 'jpg';
}

export async function uploadProductImage(image: PickedImage, productId: string): Promise<string> {
  const ext = extFromMime(image.mimeType);
  const path = `${productId}/${Date.now()}.${ext}`;
  const b64 = await FileSystem.readAsStringAsync(image.uri, { encoding: 'base64' });
  // Use ArrayBuffer rather than Uint8Array; this is the pattern Supabase
  // documents for React Native and avoids subtle binary corruption issues
  // that the atob/charCodeAt approach can hit on Hermes.
  const arrayBuffer = decodeBase64(b64);

  const { error: upErr } = await supabase.storage
    .from('products')
    .upload(path, arrayBuffer, {
      contentType: image.mimeType,
      upsert: true,
    });
  if (upErr) throw upErr;

  const { data } = supabase.storage.from('products').getPublicUrl(path);
  return data.publicUrl;
}

export async function setProductImageUrl(productId: string, imageUrl: string): Promise<void> {
  // Select the updated row back so we can detect when RLS silently drops the
  // UPDATE (returns no rows). Without this, an RLS misconfiguration looks
  // like a successful no-op from the client's perspective.
  const { data, error } = await supabase
    .from('products')
    .update({ image_url: imageUrl })
    .eq('id', productId)
    .select('id')
    .single();
  if (error) throw error;
  if (!data) {
    throw new Error(
      'Product not updated. Apply the products update policy migration (202605080003_products_update_policy.sql) in Supabase.',
    );
  }
}
