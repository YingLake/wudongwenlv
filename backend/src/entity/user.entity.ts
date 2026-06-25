import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 用户表 (user)
 * 平台用户账号信息
 */
@Entity({ name: 'user' })
export class User {
  @PrimaryGeneratedColumn({ type: 'int', comment: '用户ID' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true, comment: '用户名' })
  username: string;

  @Column({ type: 'varchar', length: 255, comment: '密码（bcrypt加密）' })
  password: string;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: '昵称' })
  nickname: string;

  @Column({ type: 'varchar', length: 20, nullable: true, comment: '手机号' })
  phone: string;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '头像URL' })
  avatar: string;

  @Column({ type: 'varchar', length: 20, default: 'user', comment: '角色：user-普通用户 admin-管理员' })
  role: string;

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '软删除标志' })
  isDeleted: number;
}
