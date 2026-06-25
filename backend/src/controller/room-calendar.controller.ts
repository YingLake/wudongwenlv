import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Inject,
} from '@midwayjs/core';
import { RoomCalendarService } from '../service/room-calendar.service';
import { success, fail } from '../utils/response';

@Controller('/room-calendar')
export class RoomCalendarController {
  @Inject()
  roomCalendarService: RoomCalendarService;

  /**
   * 查询房型在日期范围内的日历数据
   * GET /api/room-calendar/query?roomTypeId=1&startDate=2026-07-01&endDate=2026-07-31
   */
  @Get('/query')
  async query(
    @Query('roomTypeId') roomTypeId: number,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ) {
    if (!roomTypeId || !startDate || !endDate) {
      return fail('缺少查询参数（roomTypeId, startDate, endDate）');
    }
    const data = await this.roomCalendarService.query({
      roomTypeId: Number(roomTypeId),
      startDate,
      endDate,
    });
    return success(data);
  }

  /**
   * 批量设置房态日历（管理后台使用）
   * POST /api/room-calendar/batch-set
   * Body: { roomTypeId: 1, entries: [{ date: "2026-07-01", stock: 5, price: 288 }, ...] }
   */
  @Post('/batch-set')
  async batchSet(
    @Body('roomTypeId') roomTypeId: number,
    @Body('entries') entries: Array<{ date: string; stock: number; price: number }>
  ) {
    if (!roomTypeId || !entries || !entries.length) {
      return fail('缺少参数或日历数据为空');
    }
    const data = await this.roomCalendarService.batchSet({
      roomTypeId: Number(roomTypeId),
      entries,
    });
    return success(data, '日历设置成功');
  }

  /**
   * 检查房型在日期范围内是否可预订
   * GET /api/room-calendar/check-availability?roomTypeId=1&checkinDate=2026-07-10&checkoutDate=2026-07-12
   */
  @Get('/check-availability')
  async checkAvailability(
    @Query('roomTypeId') roomTypeId: number,
    @Query('checkinDate') checkinDate: string,
    @Query('checkoutDate') checkoutDate: string
  ) {
    if (!roomTypeId || !checkinDate || !checkoutDate) {
      return fail('缺少查询参数');
    }
    const data = await this.roomCalendarService.checkAvailability({
      roomTypeId: Number(roomTypeId),
      checkinDate,
      checkoutDate,
    });
    return success(data);
  }
}
