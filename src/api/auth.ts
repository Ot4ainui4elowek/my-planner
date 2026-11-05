import { apiRequest } from './client';

export interface User {
  id: string;
  login: string;
  name: string;
}

export interface LoginInput {
  login: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: User;
}

export function signInRequest(credentials: LoginInput): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { login: credentials.login.trim(), password: credentials.password },
  });
}

export async function getCurrentUser(token: string): Promise<User> {
  const body = await apiRequest<{ user: User }>('/auth/me', { token });
  return body.user;
}
