import { request } from './client';
import type { User } from './types';

type UserResponse = { user: User };

export const authApi = {
  register: (input: { name: string; email: string; password: string }) =>
    request<UserResponse>('POST', '/api/auth/register', input),
  login: (input: { email: string; password: string }) =>
    request<UserResponse>('POST', '/api/auth/login', input),
  logout: () => request<void>('POST', '/api/auth/logout'),
  me: () => request<UserResponse>('GET', '/api/auth/me'),
};
