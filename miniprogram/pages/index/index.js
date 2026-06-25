// pages/index/index.js - 民宿列表页
const { get } = require('../../utils/request');

Page({
  data: {
    list: [],
    total: 0,
    page: 1,
    pageSize: 10,
    keyword: '',
    loading: false,
    hasMore: true,
    hasError: false,
  },

  onLoad() {
    this.fetchList();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, list: [], hasMore: true });
    this.fetchList().then(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ page: this.data.page + 1 });
      this.fetchList();
    }
  },

  fetchList() {
    const { page, pageSize, keyword } = this.data;
    this.setData({ loading: true });

    return get('/homestay/list', { page, pageSize, keyword: keyword || undefined })
      .then((res) => {
        const newList = page === 1
          ? res.list
          : [...this.data.list, ...res.list];

        this.setData({
          list: newList,
          total: res.total,
          hasMore: newList.length < res.total,
          loading: false,
        });
      })
      .catch(() => {
        this.setData({ loading: false, hasError: true });
      });
  },

  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch() {
    this.setData({ page: 1, list: [], hasMore: true });
    this.fetchList();
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  },

  // 渲染星级
  renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  },
});
