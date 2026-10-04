import { ThemeColors } from '../theme/colors';
import { TaskPriority } from '../types/task';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_ORDER: TaskPriority[] = ['low', 'medium', 'high'];

export function priorityColor(level: TaskPriority, colors: ThemeColors): string {
  return level === 'high' ? colors.danger : level === 'medium' ? colors.warning : colors.success;
}
