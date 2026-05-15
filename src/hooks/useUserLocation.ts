import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

export interface Coords {
  latitude: number;
  longitude: number;
}

interface State {
  coords: Coords | null;
  status: 'idle' | 'requesting' | 'granted' | 'denied' | 'error';
  error: string | null;
}

const initial: State = { coords: null, status: 'idle', error: null };

/**
 * One-shot foreground location lookup. Call `request` to (re)try.
 * Auto-runs once on mount.
 */
export function useUserLocation(autoRequest: boolean = true) {
  const [state, setState] = useState<State>(initial);

  const request = useCallback(async () => {
    setState((s) => ({ ...s, status: 'requesting', error: null }));
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) {
        setState({ coords: null, status: 'denied', error: 'Location permission denied.' });
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setState({
        coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
        status: 'granted',
        error: null,
      });
    } catch (e) {
      setState({ coords: null, status: 'error', error: (e as Error).message });
    }
  }, []);

  useEffect(() => {
    if (autoRequest) request();
  }, [autoRequest, request]);

  return { ...state, request };
}
