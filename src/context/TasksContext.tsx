import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { Task, TaskDraft } from '../types/task';

interface TasksContextShape {
  tasks: Task[];
  addTask: (draft: TaskDraft) => void;
  updateTask: (id: string, draft: TaskDraft) => void;
  removeTask: (id: string) => void;
  toggleTask: (id: string) => void;
  getTaskById: (id: string) => Task | undefined;
}

const SEED_TASKS: Task[] = [
  { id: '1', title: 'Сдать лабораторную №2', subject: 'Мобильная разработка', priority: 'high', isCompleted: false },
  { id: '2', title: 'Повторить интегралы', subject: 'Математика', priority: 'medium', isCompleted: true },
  { id: '3', title: 'Прочитать главу 4', subject: 'Базы данных', priority: 'low', isCompleted: false },
  { id: '4', title: 'Подготовить доклад', subject: 'Английский язык', priority: 'medium', isCompleted: false },
];

const TasksContext = createContext<TasksContextShape | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);

  const addTask = useCallback((draft: TaskDraft) => {
    setTasks((existing) => [{ id: String(Date.now()), ...draft, isCompleted: false }, ...existing]);
  }, []);

  const updateTask = useCallback((id: string, draft: TaskDraft) => {
    setTasks((existing) => existing.map((entry) => (entry.id === id ? { ...entry, ...draft } : entry)));
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks((existing) => existing.filter((entry) => entry.id !== id));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((existing) =>
      existing.map((entry) => (entry.id === id ? { ...entry, isCompleted: !entry.isCompleted } : entry)),
    );
  }, []);

  const getTaskById = useCallback((id: string) => tasks.find((entry) => entry.id === id), [tasks]);

  const exposed = useMemo(
    () => ({ tasks, addTask, updateTask, removeTask, toggleTask, getTaskById }),
    [tasks, addTask, updateTask, removeTask, toggleTask, getTaskById],
  );

  return <TasksContext.Provider value={exposed}>{children}</TasksContext.Provider>;
}

export function useTasks(): TasksContextShape {
  const context = useContext(TasksContext);
  if (!context) throw new Error('useTasks должен вызываться внутри TasksProvider');
  return context;
}
