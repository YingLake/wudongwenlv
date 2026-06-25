/**
 * Axios 请求封装
 * - baseURL 指向后端接口
 * - 统一错误处理
 * - 自动携带 token
 */
import axios, { AxiosError } from 'axios';
import type { ApiResponse } from '../types';

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// 请求拦截器：自动携带 token
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器：统一处理业务错误
request.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResponse;
    if (res.code !== 200) {
      console.error(`[API Error] ${res.message}`);
      // 401 跳转登录
      if (res.code === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('loginStateChange'));
        window.location.href = '/login';
      }
      return Promise.reject(new Error(res.message));
    }
    return res.data;
  },
  (error: AxiosError) => {
    console.error('[HTTP Error]', error.message);
    return Promise.reject(error);
  }
);

export default request;
