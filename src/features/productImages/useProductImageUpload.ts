import { useState, useCallback } from 'react';
import {
  pickFromLibrary,
  captureWithCamera,
  uploadProductImage,
  setProductImageUrl,
} from './productImagesService';

export type UploadSource = 'library' | 'camera';

export type UploadResult =
  | { kind: 'success'; imageUrl: string }
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string };

interface State {
  uploading: boolean;
  error: string | null;
  imageUrl: string | null;
}

export function useProductImageUpload(productId: string) {
  const [state, setState] = useState<State>({ uploading: false, error: null, imageUrl: null });

  const run = useCallback(
    async (source: UploadSource): Promise<UploadResult> => {
      setState({ uploading: true, error: null, imageUrl: null });
      try {
        const picked = source === 'library' ? await pickFromLibrary() : await captureWithCamera();
        if (!picked) {
          setState({ uploading: false, error: null, imageUrl: null });
          return { kind: 'cancelled' };
        }
        const url = await uploadProductImage(picked, productId);
        await setProductImageUrl(productId, url);
        setState({ uploading: false, error: null, imageUrl: url });
        return { kind: 'success', imageUrl: url };
      } catch (e) {
        const message = (e as Error).message;
        setState({ uploading: false, error: message, imageUrl: null });
        return { kind: 'error', message };
      }
    },
    [productId],
  );

  return { ...state, upload: run };
}
