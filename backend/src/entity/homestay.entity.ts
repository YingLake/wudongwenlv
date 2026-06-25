import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { RoomType } from './room-type.entity';
import { CheckinInfo } from './checkin-info.entity';

/**
 * 民宿表 (homestay)
 * 苗寨民宿基本信息
 */
@Entity({ name: 'homestay' })
export class Homestay {
  @PrimaryGeneratedColumn({ type: 'int', comment: '民宿ID' })
  id: number;

  @Column({ type: 'varchar', length: 100, comment: '民宿名称' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: '民宿描述/简介' })
  description: string;

  @Column({ type: 'varchar', length: 255, comment: '民宿地址' })
  address: string;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '封面图片URL' })
  coverImage: string;

  @Column({ type: 'text', nullable: true, comment: '图片列表（JSON数组）' })
  images: string;

  @Column({ type: 'varchar', length: 20, nullable: true, comment: '联系电话' })
  phone: string;

  @Column({ type: 'decimal', precision: 2, scale: 1, default: 0, comment: '星级评分(0.0-5.0)' })
  starRating: number;

  @Column({ type: 'tinyint', default: 1, comment: '状态：1-营业 0-停业' })
  status: number;

  @Column({ type: 'simple-json', nullable: true, comment: '民宿设施服务（JSON：{ wifi: true, parking: true }）' })
  amenities: Record<string, boolean>;

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '软删除标志：0-正常 1-已删除' })
  isDeleted: number;

  // 关联
  @OneToMany(() => RoomType, (roomType) => roomType.homestay)
  roomTypes: RoomType[];

  @OneToMany(() => CheckinInfo, (info) => info.homestay)
  checkinInfos: CheckinInfo[];
}
