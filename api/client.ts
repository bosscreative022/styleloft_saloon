import axios from 'axios';
import { BASE_URL } from './config';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    'ngrok-skip-browser-warning': 'true',
<<<<<<< HEAD
    'Content-Type': 'application/json',
  },
});

export const setAuthToken = (token?: string | null) => {
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common.Authorization;
=======
  },
});

console.log('BASE URL USED:', BASE_URL);

export const setAuthToken = (token?: string) => {
  if (token) {
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    console.log('AUTH HEADER:', client.defaults.headers.common['Authorization']);
  } else {
    delete client.defaults.headers.common['Authorization'];
>>>>>>> 8aa93d7c614a21e446cb40422842d54b04c1e9ca
  }
};

export default client;
