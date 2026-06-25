// pages/booking/booking.js - 预订提交页
const { post } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    roomTypeId: 0,
    roomTypeName: '',
    basePrice: 0,
    homestayId: 0,
    homestayName: '',
    checkinDate: '',
    checkoutDate: '',
    nights: 1,
    guests: 1,
    remark: '',
    submitting: false,
    totalPrice: 0,
  },

  onLoad(options) {
    const data = {
      roomTypeId: Number(options.roomTypeId),
      roomTypeName: decodeURIComponent(options.roomTypeName || ''),
      basePrice: Number(options.basePrice),
      homestayId: Number(options.homestayId),
      homestayName: decodeURIComponent(options.homestayName || ''),
      checkinDate: options.checkinDate || '',
      checkoutDate: options.checkoutDate || '',
      nights: Number(options.nights) || 1,
      guests: Number(options.guests) || 1,
    };
    data.totalPrice = data.basePrice * data.nights;
    this.setData(data);
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  submitOrder() {
    // 检查登录
    if (!app.globalData.token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const data = this.data;
    if (!data.checkinDate || !data.checkoutDate) {
      wx.showToast({ title: '日期不完整', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    post('/order/create', {
      homestayId: data.homestayId,
      homestayName: data.homestayName,
      roomTypeId: data.roomTypeId,
      roomTypeName: data.roomTypeName,
      checkinDate: data.checkinDate,
      checkoutDate: data.checkoutDate,
      guests: data.guests,
      nights: data.nights,
      totalPrice: data.totalPrice,
      remark: data.remark,
    })
      .then((res) => {
        wx.showToast({ title: '预订成功', icon: 'success' });
        setTimeout(() => {
          wx.switchTab({ url: '/pages/order/order' });
        }, 1500);
      })
      .catch((err) => {
        wx.showToast({ title: err.message || '预订失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ submitting: false });
      });
  },
});
