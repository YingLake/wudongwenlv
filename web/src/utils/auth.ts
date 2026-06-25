/** 登录状态管理 */

export interface UserInfo {
  id: number;
  username: string;
  nickname: string;
  role: string;
}

/** 获取 token */
export function getToken(): string | null {
  return localStorage.getItem('token');
}

/** 获取用户信息 */
export function getUser(): UserInfo | null {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

/** 保存登录态 */
export function setLogin(token: string, user: UserInfo) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

/** 清除登录态 */
export function clearLogin() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

/** 是否已登录 */
export function isLoggedIn(): boolean {
  return !!getToken();
}
