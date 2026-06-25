// pages/order/order.js - 我的订单页
const { get } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    list: [],
    loading: false,
    page: 1,
    pageSize: 10,
    hasMore: true,
    isLoggedIn: false,
  },

  onShow() {
    const token = app.globalData.token || wx.getStorageSync('token');
    if (token) {
      this.setData({ isLoggedIn: true });
      this.loadOrders();
    } else {
      this.setData({ isLoggedIn: false, list: [] });
    }
  },

  loadOrders() {
    const { page, pageSize } = this.data;
    this.setData({ loading: true });

    get('/order/my-orders', { page, pageSize })
      .then((res) => {
        const newList = page === 1
          ? res.list
          : [...this.data.list, ...res.list];

        this.setData({
          list: newList,
          hasMore: newList.length < res.total,
          loading: false,
        });
      })
      .catch(() => {
        this.setData({ loading: false });
      });
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  // 状态显示
  statusText(status) {
    const map = {
      pending: '待支付',
      confirmed: '已确认',
      checked_in: '已入住',
      checked_out: '已离店',
      cancelled: '已取消',
      refunded: '已退款',
    };
    return map[status] || status;
  },

  statusClass(status) {
    const classes = {
      pending: 'orange',
      confirmed: 'green',
      checked_in: 'blue',
      checked_out: 'gray',
      cancelled: 'red',
      refunded: 'gray',
    };
    return classes[status] || 'gray';
  },
});
