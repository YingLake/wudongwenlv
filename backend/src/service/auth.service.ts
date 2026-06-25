import { Provide } from '@midwayjs/core';
import { InjectDataSource } from '@midwayjs/typeorm';
import { DataSource } from 'typeorm';
import * as jwt from 'jsonwebtoken';
import * as bcrypt from 'bcryptjs';
import { User } from '../entity/user.entity';

@Provide()
export class AuthService {
  @InjectDataSource()
  dataSource: DataSource;

  get entityManager() {
    return this.dataSource.manager;
  }

  /**
   * 用户注册
   */
  async register(username: string, password: string, nickname?: string) {
    const existing = await this.entityManager.findOne(User, {
      where: { username, isDeleted: 0 },
    });
    if (existing) {
      throw new Error('用户名已存在');
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = new User();
    user.username = username;
    user.password = hashedPassword;
    user.nickname = nickname || username;
    user.role = 'user';

    const saved = await this.entityManager.save(User, user);
    return { id: saved.id, username: saved.username, role: saved.role };
  }

  /**
   * 用户登录
   */
  async login(username: string, password: string) {
    const user = await this.entityManager.findOne(User, {
      where: { username, isDeleted: 0 },
    });
    if (!user) {
      throw new Error('用户不存在');
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      throw new Error('密码错误');
    }

    // 生成 JWT
    const jwtConfig = { secret: 'wudong-group3-jwt-secret-key-2026', expiresIn: '7d' };
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      jwtConfig.secret,
      { expiresIn: 60 * 60 * 24 * 7 } // 7天，用数字避免类型问题
    );

    return {
      token,
      user: { id: user.id, username: user.username, nickname: user.nickname, role: user.role },
    };
  }

  /**
   * 获取用户信息
   */
  async getUserById(id: number) {
    const user = await this.entityManager.findOne(User, {
      where: { id, isDeleted: 0 },
    });
    if (!user) return null;
    const { password, ...info } = user;
    return info;
  }
}
