import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeName } from '../theme/colors';
import { CreateTaskInput } from '../types/task';

export const THEME_STORAGE_KEY = '@campus-planner/theme';
export const DRAFT_STORAGE_KEY = '@campus-planner/task-draft';

export async function loadTheme(): Promise<ThemeName | null> {
  try {
    const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    return null;
  }
}

export async function saveTheme(themeName: ThemeName): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, themeName);
  } catch {
    return;
  }
}

export async function loadDraft(): Promise<CreateTaskInput | null> {
  try {
    const serialized = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
    return serialized ? (JSON.parse(serialized) as CreateTaskInput) : null;
  } catch {
    return null;
  }
}

export async function saveDraft(draft: CreateTaskInput): Promise<void> {
  try {
    await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    return;
  }
}

export async function clearDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    return;
  }
}
