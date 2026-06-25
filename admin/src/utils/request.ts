/**
 * 管理后台 Axios 封装
 */
import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

request.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.code !== 200) {
      message.error(res.message);
      if (res.code === 401) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        window.location.hash = '#/login';
      }
      return Promise.reject(new Error(res.message));
    }
    return res.data;
  },
  (error) => {
    message.error(error.message || '网络请求失败');
    return Promise.reject(error);
  }
);

export default request;
