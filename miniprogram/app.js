// app.js
App({
  globalData: {
    token: '',
    userInfo: null,
    BASE_URL: 'http://localhost:3000/api',
  },

  onLaunch() {
    // 从缓存中读取 token
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    if (token) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    }
  },

  // 全局登录方法
  login(username, password) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.BASE_URL + '/auth/login',
        method: 'POST',
        data: { username, password },
        success: (res) => {
          if (res.data.code === 200) {
            const { token, user } = res.data.data;
            this.globalData.token = token;
            this.globalData.userInfo = user;
            wx.setStorageSync('token', token);
            wx.setStorageSync('userInfo', user);
            resolve(user);
          } else {
            reject(new Error(res.data.message));
          }
        },
        fail: reject,
      });
    });
  },
});
