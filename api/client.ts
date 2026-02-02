import axios from 'axios';
import { BASE_URL } from './config';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    'ngrok-skip-browser-warning': 'true',
    'Content-Type': 'application/json',
  },
});

console.log('BASE URL USED:', BASE_URL);

export const setAuthToken = (token?: string) => {
  if (token) {
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    console.log('AUTH HEADER:', client.defaults.headers.common['Authorization']);
  } else {
    delete client.defaults.headers.common['Authorization'];
  }
};

export default client;
