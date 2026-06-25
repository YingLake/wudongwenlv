import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Homestay } from './homestay.entity';

/**
 * 入住须知表 (checkin_info)
 * 每个民宿的入住政策、退订规则等信息
 */
@Entity({ name: 'checkin_info' })
export class CheckinInfo {
  @PrimaryGeneratedColumn({ type: 'int', comment: '须知ID' })
  id: number;

  @Column({ type: 'int', comment: '所属民宿ID' })
  homestayId: number;

  @Column({ type: 'text', nullable: true, comment: '入住须知详细内容' })
  content: string;

  @Column({ type: 'varchar', length: 20, default: '14:00', comment: '入住时间（如 14:00）' })
  checkinTime: string;

  @Column({ type: 'varchar', length: 20, default: '12:00', comment: '退房时间（如 12:00）' })
  checkoutTime: string;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: '退订政策说明' })
  cancellationPolicy: string;

  @Column({ type: 'simple-json', nullable: true, comment: '其他规则（JSON对象）' })
  otherRules: Record<string, any>;

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '软删除标志' })
  isDeleted: number;

  // 关联（JoinColumn 指向已有的 homestayId 字段）
  @ManyToOne(() => Homestay, (homestay) => homestay.checkinInfos)
  @JoinColumn({ name: 'homestayId' })
  homestay: Homestay;
}
