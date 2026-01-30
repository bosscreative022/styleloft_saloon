import client from './client';
<<<<<<< HEAD
import { setAuthToken } from './client';

export const adminLogin = (email: string, password: string) => {
  setAuthToken(null);
=======

export const adminLogin = (email: string, password: string) => {
>>>>>>> 8aa93d7c614a21e446cb40422842d54b04c1e9ca
  return client.post('auth/login/', {
    email,
    password,
  });
};
