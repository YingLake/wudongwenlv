import { Middleware } from '@midwayjs/core';
import * as jwt from 'jsonwebtoken';
import { unauthorized } from '../utils/response';

const JWT_SECRET = 'wudong-group3-jwt-secret-key-2026';

@Middleware()
export class AuthMiddleware {
  resolve() {
    return async (ctx: any, next: () => Promise<any>) => {
      // 白名单：无需登录的接口
      const whiteList = [
        '/api/auth/login',
        '/api/auth/register',
        '/api/homestay/list',
        '/api/homestay/detail',
        '/api/room-type/list',
        '/api/room-type/detail',
        '/api/room-calendar/query',
        '/api/checkin-info/detail',
      ];

      if (whiteList.some((path: string) => ctx.path.startsWith(path))) {
        await next();
        return;
      }

      // 读接口（GET）无需鉴权
      if (ctx.method === 'GET') {
        await next();
        return;
      }

      // 检查 token
      const authHeader = ctx.headers.authorization || '';
      const token = authHeader.replace('Bearer ', '');

      if (!token) {
        ctx.status = 401;
        ctx.body = unauthorized();
        return;
      }

      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        ctx.state.user = decoded;
        await next();
      } catch (err: any) {
        ctx.status = 401;
        ctx.body = unauthorized('Token 无效或已过期: ' + err.message);
      }
    };
  }

  static getName() {
    return 'auth';
  }
}
