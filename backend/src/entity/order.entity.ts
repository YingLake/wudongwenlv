import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 订单表 (order)
 * 用户预订房间的订单记录
 */
@Entity({ name: 'booking_order' })
export class Order {
  @PrimaryGeneratedColumn({ type: 'int', comment: '订单ID' })
  id: number;

  @Column({ type: 'varchar', length: 32, unique: true, comment: '订单编号' })
  orderNo: string;

  @Column({ type: 'int', comment: '用户ID' })
  userId: number;

  @Column({ type: 'int', comment: '民宿ID' })
  homestayId: number;

  @Column({ type: 'int', comment: '房型ID' })
  roomTypeId: number;

  @Column({ type: 'varchar', length: 100, comment: '民宿名称（冗余，方便展示）' })
  homestayName: string;

  @Column({ type: 'varchar', length: 100, comment: '房型名称（冗余）' })
  roomTypeName: string;

  @Column({ type: 'date', comment: '入住日期' })
  checkinDate: string;

  @Column({ type: 'date', comment: '离店日期' })
  checkoutDate: string;

  @Column({ type: 'int', default: 1, comment: '入住人数' })
  guests: number;

  @Column({ type: 'int', comment: '入住晚数' })
  nights: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '总价（元）' })
  totalPrice: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'pending',
    comment: '订单状态：pending-待支付 confirmed-已确认 checked_in-已入住 checked_out-已离店 cancelled-已取消 refunded-已退款',
  })
  status: string;

  @Column({ type: 'varchar', length: 255, nullable: true, comment: '退订政策说明' })
  cancellationPolicy: string;

  @Column({ type: 'text', nullable: true, comment: '用户备注' })
  remark: string;

  @CreateDateColumn({ type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '软删除标志' })
  isDeleted: number;
}
