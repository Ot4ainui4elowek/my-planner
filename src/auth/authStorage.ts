import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const TOKEN_STORAGE_KEY = 'campus-planner.access-token';

const webStorage = Platform.OS === 'web' && typeof sessionStorage !== 'undefined' ? sessionStorage : null;

export async function saveToken(token: string): Promise<void> {
  if (webStorage) return webStorage.setItem(TOKEN_STORAGE_KEY, token);
  await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token);
}

export async function readToken(): Promise<string | null> {
  if (webStorage) return webStorage.getItem(TOKEN_STORAGE_KEY);
  return SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
}

export async function removeToken(): Promise<void> {
  if (webStorage) return webStorage.removeItem(TOKEN_STORAGE_KEY);
  await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
}
