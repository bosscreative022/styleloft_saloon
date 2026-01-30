import client from './client';
import { setAuthToken } from './client';

export const adminLogin = (email: string, password: string) => {
  setAuthToken(null);
  return client.post('auth/login/', {
    email,
    password,
  });
};
