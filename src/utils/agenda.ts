import { PRIORITY_RANK } from '../constants/priority';
import { Task } from '../types/task';
import { fromIsoDate } from './date';

export type AgendaGroupKey = 'overdue' | 'today' | 'tomorrow' | 'week' | 'later' | 'noDate';

export interface AgendaSection {
  key: AgendaGroupKey;
  title: string;
  data: Task[];
}

export const AGENDA_GROUP_TITLES: Record<AgendaGroupKey, string> = {
  overdue: 'Просрочено',
  today: 'Сегодня',
  tomorrow: 'Завтра',
  week: 'На этой неделе',
  later: 'Позже',
  noDate: 'Без срока',
};

const AGENDA_ORDER: AgendaGroupKey[] = ['overdue', 'today', 'tomorrow', 'week', 'later', 'noDate'];
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Сколько календарных дней от «сегодня» до срока (отрицательное — срок прошёл). */
export function daysUntil(dueDate: string, now: Date = new Date()): number {
  return Math.round((startOfDay(fromIsoDate(dueDate)) - startOfDay(now)) / DAY_MS);
}

export function agendaGroupOf(task: Task, now: Date = new Date()): AgendaGroupKey {
  if (!task.dueDate) return 'noDate';
  const days = daysUntil(task.dueDate, now);
  if (days < 0) return 'overdue';
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days <= 7) return 'week';
  return 'later';
}

/** Подпись «через 3 дн.», «2 дн. назад» и т.п. для строки календаря. */
export function relativeDueLabel(dueDate: string, now: Date = new Date()): string {
  const days = daysUntil(dueDate, now);
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  if (days === -1) return 'вчера';
  return days > 0 ? `через ${days} дн.` : `${-days} дн. назад`;
}

function compareByDeadline(left: Task, right: Task): number {
  if (left.dueDate && right.dueDate && left.dueDate !== right.dueDate) {
    return left.dueDate < right.dueDate ? -1 : 1;
  }
  return PRIORITY_RANK[left.priority] - PRIORITY_RANK[right.priority];
}

/**
 * Календарный список: активные задачи, разложенные по группам срока и отсортированные
 * по дедлайну (при равном сроке — по приоритету). Пустые группы не возвращаются.
 */
export function buildAgenda(tasks: Task[], now: Date = new Date()): AgendaSection[] {
  const buckets = new Map<AgendaGroupKey, Task[]>(AGENDA_ORDER.map((key) => [key, []]));
  tasks
    .filter((task) => task.status === 'active')
    .forEach((task) => buckets.get(agendaGroupOf(task, now))?.push(task));

  return AGENDA_ORDER.map((key) => ({
    key,
    title: AGENDA_GROUP_TITLES[key],
    data: [...(buckets.get(key) ?? [])].sort(compareByDeadline),
  })).filter((section) => section.data.length > 0);
}
