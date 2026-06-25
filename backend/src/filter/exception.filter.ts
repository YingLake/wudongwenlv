import { Catch, httpError } from '@midwayjs/core';
import { serverError, notFound, fail } from '../utils/response';

@Catch()
export class GlobalExceptionFilter {
  async catch(err: any, ctx: any) {
    // 404 处理
    if (err instanceof httpError.NotFoundError) {
      ctx.status = 404;
      return notFound('请求的接口不存在');
    }

    // 401 处理
    if (err instanceof httpError.UnauthorizedError) {
      ctx.status = 401;
      return fail('未登录或登录已过期', 401);
    }

    // 403 处理
    if (err instanceof httpError.ForbiddenError) {
      ctx.status = 403;
      return fail('无权限访问', 403);
    }

    // 参数验证错误
    if (err.name === 'ParameterError') {
      ctx.status = 400;
      return fail(err.message || '参数错误', 400);
    }

    // 默认 500
    ctx.status = 500;
    console.error('[Error]', err);
    return serverError(err.message || '服务器内部错误');
  }
}
