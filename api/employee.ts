import client from './client';
import { setAuthToken } from './client';

export const getEmployees = () => {
  // 🚨 IMPORTANT: employee list is PUBLIC
  setAuthToken(null);
  return client.get('list/employees/');
};

export const employeeLogin = (employee_code: string, pin: string) => {
  setAuthToken(null);
  return client.post('employee/login/', {
    employee_code,
    pin,
  });
};
