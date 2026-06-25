import { Provide } from '@midwayjs/core';
import { InjectDataSource } from '@midwayjs/typeorm';
import { DataSource } from 'typeorm';
import { CheckinInfo } from '../entity/checkin-info.entity';

@Provide()
export class CheckinInfoService {
  @InjectDataSource()
  dataSource: DataSource;

  get entityManager() {
    return this.dataSource.manager;
  }

  /**
   * 根据民宿ID获取入住须知
   */
  async getByHomestayId(homestayId: number) {
    return this.entityManager.findOne(CheckinInfo, {
      where: { homestayId, isDeleted: 0 },
    });
  }

  /**
   * 新增入住须知
   */
  async create(data: Partial<CheckinInfo>) {
    const info = this.entityManager.create(CheckinInfo, data);
    return this.entityManager.save(CheckinInfo, info);
  }

  /**
   * 更新入住须知
   */
  async update(id: number, data: Partial<CheckinInfo>) {
    const existing = await this.entityManager.findOne(CheckinInfo, {
      where: { id, isDeleted: 0 },
    });
    if (!existing) return null;

    Object.assign(existing, data);
    return this.entityManager.save(CheckinInfo, existing);
  }
}
