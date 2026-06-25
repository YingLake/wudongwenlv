/**
 * API 接口方法汇总
 */
import request from './request';
import type { Homestay, RoomType, RoomCalendar, CheckinInfo, Order, LoginResult } from '../types';

// ========== 认证 ==========
export const authApi = {
  login: (username: string, password: string) =>
    request.post<any, LoginResult>('/auth/login', { username, password }),
  register: (username: string, password: string, nickname?: string) =>
    request.post<any, LoginResult>('/auth/register', { username, password, nickname }),
  getUserInfo: () => request.get<any, any>('/auth/user-info'),
};

// ========== 民宿 ==========
export const homestayApi = {
  list: (params?: { page?: number; pageSize?: number; keyword?: string; starRating?: number }) =>
    request.get<any, { total: number; page: number; pageSize: number; list: Homestay[] }>('/homestay/list', { params }),
  detail: (id: number) => request.get<any, Homestay>('/homestay/detail', { params: { id } }),
  create: (data: Partial<Homestay>) => request.post<any, Homestay>('/homestay/create', data),
  update: (id: number, data: Partial<Homestay>) => request.put<any, Homestay>(`/homestay/update?id=${id}`, data),
  delete: (id: number) => request.del<any, null>('/homestay/delete', { params: { id } }),
};

// ========== 房型 ==========
export const roomTypeApi = {
  byHomestay: (homestayId: number) =>
    request.get<any, RoomType[]>('/room-type/by-homestay', { params: { homestayId } }),
  detail: (id: number) => request.get<any, RoomType>('/room-type/detail', { params: { id } }),
};

// ========== 房态日历 ==========
export const calendarApi = {
  query: (roomTypeId: number, startDate: string, endDate: string) =>
    request.get<any, RoomCalendar[]>('/room-calendar/query', { params: { roomTypeId, startDate, endDate } }),
  checkAvailability: (roomTypeId: number, checkinDate: string, checkoutDate: string) =>
    request.get<any, { available: boolean; unavailableDates: string[]; totalPrice: number }>(
      '/room-calendar/check-availability', { params: { roomTypeId, checkinDate, checkoutDate } }
    ),
};

// ========== 入住须知 ==========
export const checkinApi = {
  detail: (homestayId: number) =>
    request.get<any, CheckinInfo>('/checkin-info/detail', { params: { homestayId } }),
};

// ========== 订单 ==========
export const orderApi = {
  create: (data: Partial<Order>) => request.post<any, Order>('/order/create', data),
  myOrders: (page = 1, pageSize = 20) =>
    request.get<any, { total: number; page: number; pageSize: number; list: Order[] }>(
      '/order/my-orders', { params: { page, pageSize } }
    ),
  detail: (id: number) => request.get<any, Order>('/order/detail', { params: { id } }),
};
