import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Homestay } from './homestay.entity';
import { RoomCalendar } from './room-calendar.entity';

/**
 * 房型表 (room_type)
 * 民宿下辖的房间类型（如：大床房、双床房、套房等）
 */
@Entity({ name: 'room_type' })
export class RoomType {
  @PrimaryGeneratedColumn({ type: 'int', comment: '房型ID' })
  id: number;

  @Column({ type: 'int', comment: '所属民宿ID' })
  homestayId: number;

  @Column({ type: 'varchar', length: 100, comment: '房型名称' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: '房型描述' })
  description: string;

  @Column({ type: 'varchar', length: 500, nullable: true, comment: '房型封面图' })
  coverImage: string;

  @Column({ type: 'int', default: 1, comment: '最大入住人数' })
  maxGuests: number;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: '床型（如：1.8m大床、1.2m双床）' })
  bedType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '基准价格（元/晚）' })
  basePrice: number;

  @Column({ type: 'decimal', precision: 6, scale: 1, nullable: true, comment: '房间面积（平方米）' })
  area: number;

  @Column({ type: 'int', default: 1, comment: '房间总数量' })
  quantity: number;

  @Column({ type: 'simple-json', nullable: true, comment: '配套设施（JSON数组：["空调","独卫","电视"]）' })
  amenities: string[];

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '软删除标志：0-正常 1-已删除' })
  isDeleted: number;

  // 关联（JoinColumn 指向已有的 homestayId 字段）
  @ManyToOne(() => Homestay, (homestay) => homestay.roomTypes)
  @JoinColumn({ name: 'homestayId' })
  homestay: Homestay;

  @OneToMany(() => RoomCalendar, (calendar) => calendar.roomType)
  calendars: RoomCalendar[];
}
