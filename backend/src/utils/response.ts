/**
 * 统一响应格式工具
 *
 * 规范：
 *   { "code": 200, "message": "success", "data": { ... } }
 *   { "code": 400, "message": "参数错误", "data": null }
 *
 * code 含义：
 *   200 = 成功    400 = 参数错误    401 = 未登录
 *   403 = 无权限  404 = 不存在      500 = 服务器错误
 */

export function success<T = any>(data: T, message = 'success') {
  return { code: 200, message, data };
}

export function created<T = any>(data: T, message = '创建成功') {
  return { code: 200, message, data };
}

export function fail(message = '请求失败', code = 400, data = null) {
  return { code, message, data };
}

export function unauthorized(message = '未登录或登录已过期', code = 401) {
  return { code, message, data: null };
}

export function forbidden(message = '无权限访问', code = 403) {
  return { code, message, data: null };
}

export function notFound(message = '资源不存在', code = 404) {
  return { code, message, data: null };
}

export function serverError(message = '服务器内部错误', code = 500) {
  return { code, message, data: null };
}

/**
 * 生成分页响应数据
 */
export function paginate<T = any>(
  list: T[],
  total: number,
  page: number,
  pageSize: number
) {
  return {
    code: 200,
    message: 'success',
    data: { total, page, pageSize, list },
  };
}
