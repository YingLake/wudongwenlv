/**
 * 微信小程序请求封装
 * 使用说明：在微信开发者工具中开启「不校验合法域名」
 */
const app = getApp();

const request = (url, method = 'GET', data = {}) => {
  return new Promise((resolve, reject) => {
    const token = app.globalData.token || wx.getStorageSync('token');

    wx.request({
      url: app.globalData.BASE_URL + url,
      method,
      data,
      timeout: 30000,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      success: (res) => {
        if (res.data.code === 200) {
          resolve(res.data.data);
        } else if (res.data.code === 401) {
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          wx.showToast({ title: '请先登录', icon: 'none' });
          reject(new Error(res.data.message));
        } else {
          reject(new Error(res.data.message));
        }
      },
      fail: (err) => {
        console.error('[Request Error]', url, err);
        wx.showToast({ title: '网络请求失败', icon: 'none', duration: 3000 });
        reject(err);
      },
    });
  });
};

// ⚠️ 微信小程序必须用 module.exports，不能用 export
module.exports = {
  get: (url, data) => request(url, 'GET', data),
  post: (url, data) => request(url, 'POST', data),
  put: (url, data) => request(url, 'PUT', data),
  del: (url, data) => request(url, 'DELETE', data),
};
