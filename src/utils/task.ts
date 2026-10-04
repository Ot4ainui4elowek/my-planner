import { PRIORITY_RANK } from '../constants/priority';
import { StatusFilter, Task } from '../types/task';

export interface TaskCounts {
  total: number;
  active: number;
  completed: number;
}

export function countTasks(tasks: Task[]): TaskCounts {
  const completed = tasks.filter((task) => task.status === 'completed').length;
  return { total: tasks.length, active: tasks.length - completed, completed };
}

export function sortByPriority(tasks: Task[]): Task[] {
  return [...tasks].sort((left, right) => PRIORITY_RANK[left.priority] - PRIORITY_RANK[right.priority]);
}

export function filterByStatus(tasks: Task[], filter: StatusFilter): Task[] {
  return filter === 'all' ? tasks : tasks.filter((task) => task.status === filter);
}

export function isOverdue(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  const deadline = new Date(`${task.dueDate}T23:59:59`);
  return !Number.isNaN(deadline.getTime()) && deadline.getTime() < now.getTime();
}

export function filterTasks(tasks: Task[], query: string): Task[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return tasks;
  return tasks.filter(
    (task) => task.title.toLowerCase().includes(needle) || task.subject.toLowerCase().includes(needle),
  );
}

export function isValidDueDate(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const parsed = new Date(`${raw}T00:00:00`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === raw;
}
