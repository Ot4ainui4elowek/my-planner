import { useContext } from 'react';
import { TasksContext, TasksContextShape } from '../context/TasksContext';

export function useTasks(): TasksContextShape {
  const context = useContext(TasksContext);
  if (!context) throw new Error('useTasks должен вызываться внутри TasksProvider');
  return context;
}
