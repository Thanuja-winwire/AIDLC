import { request, segment } from './client';
import type { Role, User } from './types';

type UserResponse = { user: User };

export interface StaffInput {
  name: string;
  email: string;
  role: Exclude<Role, 'LEARNER'>;
  password: string;
}

export const usersApi = {
  list: () => request<{ users: User[] }>('GET', '/api/admin/users'),
  create: (input: StaffInput) => request<UserResponse>('POST', '/api/admin/users', input),
  update: (userId: string, changes: { name?: string; email?: string }) =>
    request<UserResponse>('PATCH', `/api/admin/users/${segment(userId)}`, changes),
  deactivate: (userId: string) =>
    request<UserResponse>('POST', `/api/admin/users/${segment(userId)}/deactivate`),
};
