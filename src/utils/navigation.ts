import { router } from 'expo-router';

/** Назад, а если истории нет (открыли экран по прямой ссылке или после перезапуска) — на список задач. */
export function goBackOrHome(): void {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
