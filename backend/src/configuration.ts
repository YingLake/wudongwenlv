import { Configuration, App } from '@midwayjs/core';
import * as koa from '@midwayjs/koa';
import * as typeorm from '@midwayjs/typeorm';
import { join } from 'path';
import { AuthMiddleware } from './middleware/auth.middleware';

@Configuration({
  imports: [koa, typeorm],
  importConfigs: [join(__dirname, './config')],
})
export class ContainerConfiguration {
  @App()
  app!: koa.Application;

  async onReady() {
    // 注册全局中间件（JWT 鉴权 + 异常处理）
    // 注册中间件（AuthMiddleware 的 resolve() 在运行时会被框架正确调用）
    this.app.use(AuthMiddleware as any);
    console.log('[Group3-Backend] 住宿预订模块后端服务已启动');
  }
}
