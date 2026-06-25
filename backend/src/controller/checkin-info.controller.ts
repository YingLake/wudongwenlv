import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Query,
  Inject,
} from '@midwayjs/core';
import { CheckinInfoService } from '../service/checkin-info.service';
import { success, fail, notFound } from '../utils/response';

@Controller('/checkin-info')
export class CheckinInfoController {
  @Inject()
  checkinInfoService: CheckinInfoService;

  @Get('/detail')
  async detail(@Query('homestayId') homestayId: number) {
    if (!homestayId) return fail('缺少民宿ID');
    const data = await this.checkinInfoService.getByHomestayId(Number(homestayId));
    if (!data) return success(null, '该民宿暂未设置入住须知');
    return success(data);
  }

  @Post('/create')
  async create(
    @Body('homestayId') homestayId: number,
    @Body('content') content: string,
    @Body('checkinTime') checkinTime: string,
    @Body('checkoutTime') checkoutTime: string,
    @Body('cancellationPolicy') cancellationPolicy: string,
    @Body('otherRules') otherRules: Record<string, any>
  ) {
    if (!homestayId) return fail('缺少民宿ID');
    const data = await this.checkinInfoService.create({
      homestayId,
      content,
      checkinTime: checkinTime || '14:00',
      checkoutTime: checkoutTime || '12:00',
      cancellationPolicy,
      otherRules,
    });
    return success(data, '创建成功');
  }

  @Put('/update')
  async update(
    @Query('id') id: number,
    @Body('content') content: string,
    @Body('checkinTime') checkinTime: string,
    @Body('checkoutTime') checkoutTime: string,
    @Body('cancellationPolicy') cancellationPolicy: string
  ) {
    if (!id) return fail('缺少须知ID');
    const data = await this.checkinInfoService.update(Number(id), {
      content,
      checkinTime,
      checkoutTime,
      cancellationPolicy,
    });
    if (!data) return notFound('入住须知不存在');
    return success(data, '更新成功');
  }
}
