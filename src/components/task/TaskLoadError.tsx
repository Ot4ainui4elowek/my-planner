import { goBackOrHome } from '../../utils/navigation';
import { isNotFound, userMessage } from '../../api/client';
import { EmptyState } from '../ui/EmptyState';

interface TaskLoadErrorInputs {
  error: unknown;
  onRetry: () => void;
}

/** Состояние экрана задачи, когда её не удалось получить: отсутствует (404) или ошибка сети/сервера. */
export function TaskLoadError({ error, onRetry }: TaskLoadErrorInputs) {
  const isMissing = isNotFound(error);
  return (
    <EmptyState
      icon={isMissing ? 'help-circle-outline' : 'cloud-offline-outline'}
      title={isMissing ? 'Задача не найдена' : 'Не удалось загрузить задачу'}
      description={isMissing ? 'Возможно, она была удалена' : userMessage(error)}
      actionLabel={isMissing ? 'К списку задач' : 'Повторить'}
      actionIcon={isMissing ? 'arrow-back' : 'refresh'}
      onAction={isMissing ? goBackOrHome : onRetry}
    />
  );
}
