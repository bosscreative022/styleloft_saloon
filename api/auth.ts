import client from './client';

export const adminLogin = (email: string, password: string) => {
  return client.post('auth/login/', {
    email,
    password,
  });
};
