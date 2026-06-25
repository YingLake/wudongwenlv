/**
 * 管理后台 API 接口
 */
import request from './request';

export const authApi = {
  login: (username: string, password: string) =>
    request.post<any, { token: string; user: any }>('/auth/login', { username, password }),
  userInfo: () => request.get<any, any>('/auth/user-info'),
};

export const homestayApi = {
  list: (params?: any) =>
    request.get<any, { total: number; page: number; pageSize: number; list: any[] }>('/homestay/list', { params }),
  detail: (id: number) => request.get<any, any>('/homestay/detail', { params: { id } }),
  create: (data: any) => request.post<any, any>('/homestay/create', data),
  update: (id: number, data: any) => request.put<any, any>(`/homestay/update?id=${id}`, data),
  delete: (id: number) => request.delete('/homestay/delete', { params: { id } }),
};

export const roomTypeApi = {
  list: (params?: any) =>
    request.get<any, { total: number; page: number; pageSize: number; list: any[] }>('/room-type/list', { params }),
  create: (data: any) => request.post<any, any>('/room-type/create', data),
  update: (id: number, data: any) => request.put<any, any>(`/room-type/update?id=${id}`, data),
  delete: (id: number) => request.delete('/room-type/delete', { params: { id } }),
};

export const calendarApi = {
  query: (roomTypeId: number, startDate: string, endDate: string) =>
    request.get<any, any[]>('/room-calendar/query', { params: { roomTypeId, startDate, endDate } }),
  batchSet: (roomTypeId: number, entries: Array<{ date: string; stock: number; price: number }>) =>
    request.post<any, any[]>('/room-calendar/batch-set', { roomTypeId, entries }),
};

export const checkinApi = {
  detail: (homestayId: number) => request.get<any, any>('/checkin-info/detail', { params: { homestayId } }),
  create: (data: any) => request.post<any, any>('/checkin-info/create', data),
  update: (id: number, data: any) => request.put<any, any>(`/checkin-info/update?id=${id}`, data),
};

export const orderApi = {
  list: (params?: any) =>
    request.get<any, { total: number; page: number; pageSize: number; list: any[] }>('/order/list', { params }),
  updateStatus: (id: number, status: string) =>
    request.put<any, any>(`/order/status?id=${id}`, { status }),
  delete: (id: number) => request.delete('/order/delete', { params: { id } }),
};
