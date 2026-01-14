import client from './client';

export const getEmployees = () => {
  return client.get('list/employees/');
};

export const employeeLogin = (employee_code: string, pin: string) => {
  return client.post('employee/login/', {
    employee_code,
    pin,
  });
};
