import api from './client';

export const createAppointment = (payload: {
  customer_name: string;
  customer_phone: string;
  appointment_date: string;
  appointment_time: string;
  services: number[];
}) => api.post('/employee/appointments/', payload);
