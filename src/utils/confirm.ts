import { Alert, Platform } from 'react-native';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}

const WEB_DIALOG_DELAY_MS = 120;

export function askConfirmation(options: ConfirmOptions): void {
  const { title, message, confirmLabel, cancelLabel = 'Отмена', destructive = false, onConfirm, onCancel } = options;

  if (Platform.OS === 'web') {
    setTimeout(() => {
      const isAccepted = window.confirm(`${title}\n\n${message}`);
      if (isAccepted) onConfirm();
      else onCancel?.();
    }, WEB_DIALOG_DELAY_MS);
    return;
  }

  Alert.alert(
    title,
    message,
    [
      { text: cancelLabel, style: 'cancel', onPress: onCancel },
      { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
    ],
    { cancelable: false },
  );
}
