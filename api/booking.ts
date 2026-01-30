import api from './client';

export type AppointmentPayload = {
  customer_name: string;
  customer_phone: string;
  appointment_date: string;
  appointment_time: string;
  services: number[];
  notes?: string | null;
  coupon_code?: string | null;
};

export const createAppointment = (payload: AppointmentPayload) => {
  return api.post('employee/appointments/', payload);
};
