export enum ACCESS_LEVEL {
  READ = 'read',
  WRITE = 'write',
  ADMIN = 'admin',
}

export const isValidAccessLevel = (value: string): value is ACCESS_LEVEL =>
  Object.values(ACCESS_LEVEL).includes(value as ACCESS_LEVEL);
