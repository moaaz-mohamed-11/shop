import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function safeNavigate<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName],
): boolean {
  if (!navigationRef.isReady()) return false;
  try {
    // @ts-expect-error - params is unioned across routes; runtime accepts undefined
    navigationRef.navigate(name, params);
    return true;
  } catch {
    return false;
  }
}
