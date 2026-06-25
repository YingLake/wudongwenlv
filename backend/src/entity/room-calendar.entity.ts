import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { RoomType } from './room-type.entity';

/**
 * 房态日历表 (room_calendar)
 * 同一房型每天库存和价格可以不同
 * 联合唯一索引：(room_type_id, date)
 */
@Entity({ name: 'room_calendar' })
@Unique(['roomTypeId', 'date'])
export class RoomCalendar {
  @PrimaryGeneratedColumn({ type: 'int', comment: '日历记录ID' })
  id: number;

  @Column({ type: 'int', comment: '房型ID' })
  roomTypeId: number;

  @Column({ type: 'date', comment: '日期' })
  date: string;

  @Column({ type: 'int', default: 0, comment: '当天可用库存' })
  stock: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '当天价格' })
  price: number;

  @Column({ type: 'tinyint', default: 0, comment: '是否已售罄：0-未售罄 1-已售罄' })
  isBooked: number;

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '软删除标志' })
  isDeleted: number;

  // 关联（JoinColumn 指向已有的 roomTypeId 字段）
  @ManyToOne(() => RoomType, (roomType) => roomType.calendars)
  @JoinColumn({ name: 'roomTypeId' })
  roomType: RoomType;
}
