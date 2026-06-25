import { Provide } from '@midwayjs/core';
import { InjectDataSource } from '@midwayjs/typeorm';
import { DataSource } from 'typeorm';
import { RoomType } from '../entity/room-type.entity';

@Provide()
export class RoomTypeService {
  @InjectDataSource()
  dataSource: DataSource;

  get entityManager() {
    return this.dataSource.manager;
  }

  /**
   * 按民宿ID查询房型列表
   */
  async listByHomestay(homestayId: number) {
    return this.entityManager.find(RoomType, {
      where: { homestayId, isDeleted: 0 },
      order: { basePrice: 'ASC' },
    });
  }

  /**
   * 分页查询所有房型（管理后台用）
   */
  async list(params: { page: number; pageSize: number; homestayId?: number }) {
    const { page, pageSize, homestayId } = params;
    const where: any = { isDeleted: 0 };
    if (homestayId) where.homestayId = homestayId;

    const [list, total] = await this.entityManager.findAndCount(RoomType, {
      where,
      relations: ['homestay'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return { list, total, page, pageSize };
  }

  /**
   * 房型详情
   */
  async detail(id: number) {
    return this.entityManager.findOne(RoomType, {
      where: { id, isDeleted: 0 },
      relations: ['homestay'],
    });
  }

  /**
   * 新增房型
   */
  async create(data: Partial<RoomType>) {
    const roomType = this.entityManager.create(RoomType, data);
    return this.entityManager.save(RoomType, roomType);
  }

  /**
   * 更新房型
   */
  async update(id: number, data: Partial<RoomType>) {
    const existing = await this.entityManager.findOne(RoomType, {
      where: { id, isDeleted: 0 },
    });
    if (!existing) return null;

    Object.assign(existing, data);
    return this.entityManager.save(RoomType, existing);
  }

  /**
   * 软删除
   */
  async softDelete(id: number) {
    const existing = await this.entityManager.findOne(RoomType, {
      where: { id, isDeleted: 0 },
    });
    if (!existing) return null;

    existing.isDeleted = 1;
    return this.entityManager.save(RoomType, existing);
  }
}
