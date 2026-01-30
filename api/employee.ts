import client from './client';
<<<<<<< HEAD
import { setAuthToken } from './client';

export const getEmployees = () => {
  // 🚨 IMPORTANT: employee list is PUBLIC
  setAuthToken(null);
=======

export const getEmployees = () => {
>>>>>>> 8aa93d7c614a21e446cb40422842d54b04c1e9ca
  return client.get('list/employees/');
};

export const employeeLogin = (employee_code: string, pin: string) => {
<<<<<<< HEAD
  setAuthToken(null);
=======
>>>>>>> 8aa93d7c614a21e446cb40422842d54b04c1e9ca
  return client.post('employee/login/', {
    employee_code,
    pin,
  });
};
