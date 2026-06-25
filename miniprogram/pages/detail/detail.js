// pages/detail/detail.js - 民宿详情页
const { get } = require('../../utils/request');

Page({
  data: {
    homestay: null,
    roomTypes: [],
    checkinInfo: null,
    loading: true,
    // 快捷预订面板
    showBooking: false,
    selectedRoom: null,
    checkinDate: '',
    checkoutDate: '',
    guests: 1,
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ 'homestay.id': Number(options.id) });
      this.fetchDetail(Number(options.id));
    }
  },

  fetchDetail(id) {
    this.setData({ loading: true });

    Promise.all([
      get('/homestay/detail', { id }),
      get('/room-type/by-homestay', { homestayId: id }),
      get('/checkin-info/detail', { homestayId: id }).catch(() => null),
    ])
      .then(([homestay, roomTypes, checkinInfo]) => {
        this.setData({ homestay, roomTypes, checkinInfo, loading: false });
      })
      .catch(() => {
        wx.showToast({ title: '加载失败', icon: 'none' });
        this.setData({ loading: false });
      });
  },

  onBookTap(e) {
    const room = e.currentTarget.dataset.room;
    if (!room) return;

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);

    this.setData({
      showBooking: true,
      selectedRoom: room,
      checkinDate: this.formatDate(tomorrow),
      checkoutDate: this.formatDate(dayAfter),
      guests: 1,
    });
  },

  onCheckinDateChange(e) {
    this.setData({ checkinDate: e.detail.value });
  },

  onCheckoutDateChange(e) {
    this.setData({ checkoutDate: e.detail.value });
  },

  onGuestsChange(e) {
    this.setData({ guests: Number(e.detail.value) });
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  confirmBooking() {
    const { selectedRoom, checkinDate, checkoutDate, guests, homestay } = this.data;

    if (!checkinDate || !checkoutDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' });
      return;
    }

    const nights = Math.ceil(
      (new Date(checkoutDate).getTime() - new Date(checkinDate).getTime()) / (1000 * 60 * 60 * 24)
    );

    if (nights <= 0) {
      wx.showToast({ title: '离店日期需晚于入住日期', icon: 'none' });
      return;
    }

    wx.navigateTo({
      url: `/pages/booking/booking?roomTypeId=${selectedRoom.id}&roomTypeName=${encodeURIComponent(selectedRoom.name)}&basePrice=${selectedRoom.basePrice}&homestayId=${homestay.id}&homestayName=${encodeURIComponent(homestay.name)}&checkinDate=${checkinDate}&checkoutDate=${checkoutDate}&nights=${nights}&guests=${guests}`,
    });
  },

  closeBooking() {
    this.setData({ showBooking: false, selectedRoom: null });
  },

  // 渲染星级
  renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  },
});
