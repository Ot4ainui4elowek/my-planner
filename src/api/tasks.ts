import { CreateTaskInput, Task, TaskListResponse, TaskResponse, UpdateTaskInput } from '../types/task';
import { apiRequest } from './client';

export async function getTasks(token: string): Promise<Task[]> {
  const body = await apiRequest<TaskListResponse>('/tasks', { token });
  return body.items;
}

export async function getTaskById(id: string, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(id)}`, { token });
  return body.item;
}

export async function createTask(input: CreateTaskInput, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>('/tasks', { method: 'POST', token, body: input });
  return body.item;
}

export async function updateTask(id: string, input: UpdateTaskInput, token: string): Promise<Task> {
  const body = await apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    token,
    body: input,
  });
  return body.item;
}

export async function deleteTask(id: string, token: string): Promise<void> {
  await apiRequest<void>(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE', token });
}
