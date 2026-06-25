import { Provide } from '@midwayjs/core';
import { InjectDataSource } from '@midwayjs/typeorm';
import { DataSource, Like } from 'typeorm';
import { Homestay } from '../entity/homestay.entity';

@Provide()
export class HomestayService {
  @InjectDataSource()
  dataSource: DataSource;

  get entityManager() {
    return this.dataSource.manager;
  }

  /**
   * 分页查询民宿列表
   */
  async list(params: {
    page: number;
    pageSize: number;
    keyword?: string;
    starRating?: number;
    status?: number;
  }) {
    const { page, pageSize, keyword, starRating, status } = params;
    const where: any = { isDeleted: 0 };

    if (keyword) {
      where.name = Like(`%${keyword}%`);
    }
    if (starRating !== undefined) {
      where.starRating = starRating;
    }
    if (status !== undefined) {
      where.status = status;
    }

    const [list, total] = await this.entityManager.findAndCount(Homestay, {
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return { list, total, page, pageSize };
  }

  /**
   * 民宿详情
   */
  async detail(id: number) {
    return this.entityManager.findOne(Homestay, {
      where: { id, isDeleted: 0 },
      relations: ['roomTypes', 'checkinInfos'],
    });
  }

  /**
   * 新增民宿
   */
  async create(data: Partial<Homestay>) {
    const homestay = this.entityManager.create(Homestay, data);
    return this.entityManager.save(Homestay, homestay);
  }

  /**
   * 更新民宿
   */
  async update(id: number, data: Partial<Homestay>) {
    const existing = await this.entityManager.findOne(Homestay, {
      where: { id, isDeleted: 0 },
    });
    if (!existing) return null;

    Object.assign(existing, data);
    return this.entityManager.save(Homestay, existing);
  }

  /**
   * 软删除
   */
  async softDelete(id: number) {
    const existing = await this.entityManager.findOne(Homestay, {
      where: { id, isDeleted: 0 },
    });
    if (!existing) return null;

    existing.isDeleted = 1;
    return this.entityManager.save(Homestay, existing);
  }
}
