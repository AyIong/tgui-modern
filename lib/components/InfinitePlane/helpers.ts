import type { ViewProps } from './types';

export const defaultStorageKey = 'infinite-plane';
export function loadView(key: string): ViewProps | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}
