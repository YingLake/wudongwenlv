import {
  Controller,
  Post,
  Get,
  Body,
  Inject,
} from '@midwayjs/core';
import { AuthService } from '../service/auth.service';
import { success, fail } from '../utils/response';

@Controller('/auth')
export class AuthController {
  @Inject()
  authService: AuthService;

  @Inject()
  ctx: any;

  @Post('/register')
  async register(
    @Body('username') username: string,
    @Body('password') password: string,
    @Body('nickname') nickname?: string
  ) {
    if (!username || !password) {
      return fail('用户名和密码不能为空');
    }
    if (password.length < 6) {
      return fail('密码长度不能少于6位');
    }

    try {
      const result = await this.authService.register(username, password, nickname);
      return success(result, '注册成功');
    } catch (err: any) {
      return fail(err.message);
    }
  }

  @Post('/login')
  async login(
    @Body('username') username: string,
    @Body('password') password: string
  ) {
    if (!username || !password) {
      return fail('用户名和密码不能为空');
    }

    try {
      const result = await this.authService.login(username, password);
      return success(result, '登录成功');
    } catch (err: any) {
      return fail(err.message);
    }
  }

  @Get('/user-info')
  async getUserInfo() {
    const user = this.ctx.state.user;
    if (!user) {
      return fail('未登录', 401);
    }

    const info = await this.authService.getUserById(user.id);
    if (!info) {
      return fail('用户不存在', 404);
    }
    return success(info);
  }
}
