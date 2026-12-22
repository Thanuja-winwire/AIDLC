import { request } from './client';
import type { User } from './types';

type UserResponse = { user: User };

export const register = async (email: string, password: string): Promise<User> =>
  (await request<UserResponse>('POST', '/api/auth/register', { email, password })).user;

export const login = async (email: string, password: string): Promise<User> =>
  (await request<UserResponse>('POST', '/api/auth/login', { email, password })).user;

export const logout = (): Promise<void> => request<void>('POST', '/api/auth/logout');

export const currentUser = async (): Promise<User> =>
  (await request<UserResponse>('GET', '/api/auth/me')).user;
