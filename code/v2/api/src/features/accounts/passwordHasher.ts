import bcrypt from 'bcryptjs';

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

const COST = 12;

export const bcryptHasher: PasswordHasher = {
  hash: (password) => bcrypt.hash(password, COST),
  verify: (password, hash) => bcrypt.compare(password, hash),
};
