import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTask, deleteTask, getTaskById, getTasks, updateTask } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { CreateTaskInput, UpdateTaskInput } from '../../types/task';

function useSession() {
  const { user, accessToken } = useAuth();
  return { userId: user?.id, token: accessToken ?? '' };
}

export function useTasksQuery() {
  const { user, accessToken } = useAuth();
  return useQuery({
    queryKey: ['tasks', user?.id],
    queryFn: () => getTasks(accessToken as string),
    enabled: Boolean(accessToken && user),
  });
}

export function useTaskQuery(id: string | undefined) {
  const { user, accessToken } = useAuth();
  return useQuery({
    queryKey: ['tasks', user?.id, id],
    queryFn: () => getTaskById(id as string, accessToken as string),
    enabled: Boolean(accessToken && user && id),
  });
}

export function useCreateTask() {
  const { userId, token } = useSession();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input, token),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks', userId] }),
  });
}

export function useUpdateTask() {
  const { userId, token } = useSession();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => updateTask(id, input, token),
    onSuccess: (_task, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks', userId, id] }),
        queryClient.invalidateQueries({ queryKey: ['tasks', userId] }),
      ]),
  });
}

export function useDeleteTask() {
  const { userId, token } = useSession();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTask(id, token),
    onSuccess: (_void, id) => {
      queryClient.removeQueries({ queryKey: ['tasks', userId, id] });
      return queryClient.invalidateQueries({ queryKey: ['tasks', userId] });
    },
  });
}
