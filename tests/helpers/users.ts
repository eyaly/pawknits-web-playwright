// Demo accounts for the PawKnits website. Change a username or password here only.

export type User = { username: string; password: string };

export const VALID_USER: User = { username: 'standard_user', password: 'secret_sauce' };

export const LOCKED_USER: User = { username: 'locked_out_user', password: 'secret_sauce' };

export const WRONG_USERNAME_USER: User = { username: 'wrong_user', password: 'secret_sauce' };
