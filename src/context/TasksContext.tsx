import { createContext, ReactNode, useCallback, useMemo, useState } from 'react';
import { CreateTaskInput, Task, UpdateTaskInput } from '../types/task';

export interface TasksContextShape {
  tasks: Task[];
  createTask: (input: CreateTaskInput) => void;
  updateTask: (id: string, input: UpdateTaskInput) => void;
  removeTask: (id: string) => void;
  restoreTask: (task: Task) => void;
  toggleTaskStatus: (id: string) => void;
  getTaskById: (id: string) => Task | undefined;
}

const SEED_TASKS: Task[] = [
  {
    id: '1',
    title: 'Сдать лабораторную №3',
    subject: 'Мобильная разработка',
    priority: 'high',
    status: 'active',
    createdAt: '2026-09-01T09:00:00.000Z',
    dueDate: '2026-12-20',
  },
  {
    id: '2',
    title: 'Повторить интегралы',
    subject: 'Математика',
    priority: 'medium',
    status: 'completed',
    createdAt: '2026-09-02T09:00:00.000Z',
  },
  {
    id: '3',
    title: 'Прочитать главу 4',
    subject: 'Базы данных',
    priority: 'low',
    status: 'active',
    createdAt: '2026-09-03T09:00:00.000Z',
    dueDate: '2026-09-10',
  },
  {
    id: '4',
    title: 'Подготовить доклад',
    subject: 'Английский язык',
    priority: 'medium',
    status: 'active',
    createdAt: '2026-09-04T09:00:00.000Z',
  },
];

export const TasksContext = createContext<TasksContextShape | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);

  const createTask = useCallback((input: CreateTaskInput) => {
    const created: Task = {
      id: String(Date.now()),
      ...input,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setTasks((existing) => [created, ...existing]);
  }, []);

  const updateTask = useCallback((id: string, input: UpdateTaskInput) => {
    setTasks((existing) => existing.map((entry) => (entry.id === id ? { ...entry, ...input } : entry)));
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks((existing) => existing.filter((entry) => entry.id !== id));
  }, []);

  const restoreTask = useCallback((task: Task) => {
    setTasks((existing) => (existing.some((entry) => entry.id === task.id) ? existing : [task, ...existing]));
  }, []);

  const toggleTaskStatus = useCallback((id: string) => {
    setTasks((existing) =>
      existing.map((entry) =>
        entry.id === id ? { ...entry, status: entry.status === 'active' ? 'completed' : 'active' } : entry,
      ),
    );
  }, []);

  const getTaskById = useCallback((id: string) => tasks.find((entry) => entry.id === id), [tasks]);

  const exposed = useMemo(
    () => ({ tasks, createTask, updateTask, removeTask, restoreTask, toggleTaskStatus, getTaskById }),
    [tasks, createTask, updateTask, removeTask, restoreTask, toggleTaskStatus, getTaskById],
  );

  return <TasksContext.Provider value={exposed}>{children}</TasksContext.Provider>;
}
