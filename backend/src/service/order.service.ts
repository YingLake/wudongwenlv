import { Provide } from '@midwayjs/core';
import { InjectDataSource } from '@midwayjs/typeorm';
import { DataSource } from 'typeorm';
import { Order } from '../entity/order.entity';

@Provide()
export class OrderService {
  @InjectDataSource()
  dataSource: DataSource;

  get entityManager() {
    return this.dataSource.manager;
  }

  /**
   * 生成订单编号
   */
  private generateOrderNo(): string {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `BK${dateStr}${random}`;
  }

  /**
   * 创建订单
   */
  async create(data: {
    userId: number;
    homestayId: number;
    homestayName: string;
    roomTypeId: number;
    roomTypeName: string;
    checkinDate: string;
    checkoutDate: string;
    guests: number;
    nights: number;
    totalPrice: number;
    remark?: string;
    cancellationPolicy?: string;
  }) {
    const order = this.entityManager.create(Order, {
      ...data,
      orderNo: this.generateOrderNo(),
      status: 'pending',
    });
    return this.entityManager.save(Order, order);
  }

  /**
   * 分页查询订单（管理后台用）
   */
  async list(params: {
    page: number;
    pageSize: number;
    status?: string;
    userId?: number;
  }) {
    const { page, pageSize, status, userId } = params;
    const where: any = { isDeleted: 0 };

    if (status) where.status = status;
    if (userId) where.userId = userId;

    const [list, total] = await this.entityManager.findAndCount(Order, {
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return { list, total, page, pageSize };
  }

  /**
   * 订单详情
   */
  async detail(id: number) {
    return this.entityManager.findOne(Order, {
      where: { id, isDeleted: 0 },
    });
  }

  /**
   * 更新订单状态
   */
  async updateStatus(id: number, status: string) {
    const existing = await this.entityManager.findOne(Order, {
      where: { id, isDeleted: 0 },
    });
    if (!existing) return null;

    existing.status = status;
    return this.entityManager.save(Order, existing);
  }

  /**
   * 软删除
   */
  async softDelete(id: number) {
    const existing = await this.entityManager.findOne(Order, {
      where: { id, isDeleted: 0 },
    });
    if (!existing) return null;

    existing.isDeleted = 1;
    return this.entityManager.save(Order, existing);
  }

  /**
   * 查询用户订单列表
   */
  async userOrders(userId: number, page: number, pageSize: number) {
    const [list, total] = await this.entityManager.findAndCount(Order, {
      where: { userId, isDeleted: 0 },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return { list, total, page, pageSize };
  }
}
