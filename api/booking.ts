import api from './client';

<<<<<<< HEAD
export type AppointmentPayload = {
=======
export const createAppointment = (payload: {
>>>>>>> 8aa93d7c614a21e446cb40422842d54b04c1e9ca
  customer_name: string;
  customer_phone: string;
  appointment_date: string;
  appointment_time: string;
  services: number[];
<<<<<<< HEAD
  notes?: string | null;
  coupon_code?: string | null;
};

export const createAppointment = (payload: AppointmentPayload) => {
  return api.post('employee/appointments/', payload);
};
=======
}) => api.post('/employee/appointments/', payload);
>>>>>>> 8aa93d7c614a21e446cb40422842d54b04c1e9ca
