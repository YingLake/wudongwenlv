import { Provide } from '@midwayjs/core';
import { InjectDataSource } from '@midwayjs/typeorm';
import { DataSource, Between } from 'typeorm';
import { RoomCalendar } from '../entity/room-calendar.entity';

@Provide()
export class RoomCalendarService {
  @InjectDataSource()
  dataSource: DataSource;

  get entityManager() {
    return this.dataSource.manager;
  }

  /**
   * 查询某房型在日期范围内的日历数据
   */
  async query(params: {
    roomTypeId: number;
    startDate: string;
    endDate: string;
  }) {
    const { roomTypeId, startDate, endDate } = params;

    return this.entityManager.find(RoomCalendar, {
      where: {
        roomTypeId,
        date: Between(startDate, endDate),
        isDeleted: 0,
      },
      order: { date: 'ASC' },
    });
  }

  /**
   * 批量设置房态日历（用于管理后台）
   */
  async batchSet(data: {
    roomTypeId: number;
    entries: Array<{ date: string; stock: number; price: number }>;
  }) {
    const { roomTypeId, entries } = data;
    const results: RoomCalendar[] = [];

    for (const entry of entries) {
      const existing = await this.entityManager.findOne(RoomCalendar, {
        where: {
          roomTypeId,
          date: entry.date,
          isDeleted: 0,
        },
      });

      if (existing) {
        existing.stock = entry.stock;
        existing.price = entry.price;
        existing.isBooked = entry.stock <= 0 ? 1 : 0;
        results.push(await this.entityManager.save(RoomCalendar, existing));
      } else {
        const cal = this.entityManager.create(RoomCalendar, {
          roomTypeId,
          date: entry.date,
          stock: entry.stock,
          price: entry.price,
          isBooked: entry.stock <= 0 ? 1 : 0,
        });
        results.push(await this.entityManager.save(RoomCalendar, cal));
      }
    }

    return results;
  }

  /**
   * 按日期范围检查可用库存
   */
  async checkAvailability(params: {
    roomTypeId: number;
    checkinDate: string;
    checkoutDate: string;
  }) {
    const { roomTypeId, checkinDate, checkoutDate } = params;
    const dates = this.getDateRange(checkinDate, checkoutDate);

    const records = await this.entityManager.find(RoomCalendar, {
      where: {
        roomTypeId,
        date: Between(checkinDate, checkoutDate),
        isDeleted: 0,
      },
      order: { date: 'ASC' },
    });

    const unavailable: string[] = [];
    for (const d of dates) {
      const record = records.find((r) => r.date === d);
      if (!record || record.stock <= 0) {
        unavailable.push(d);
      }
    }

    return {
      available: unavailable.length === 0,
      unavailableDates: unavailable,
      totalPrice: records.reduce((sum, r) => sum + Number(r.price), 0),
    };
  }

  /**
   * 生成日期范围列表（不含离店当天）
   */
  private getDateRange(start: string, end: string): string[] {
    const dates: string[] = [];
    const startDate = new Date(start);
    const endDate = new Date(end);

    const current = new Date(startDate);
    while (current < endDate) {
      dates.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }
    return dates;
  }
}
