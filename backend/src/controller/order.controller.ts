import {
  Controller,
  Get,
  Post,
  Put,
  Del,
  Body,
  Query,
  Inject,
} from '@midwayjs/core';
import { OrderService } from '../service/order.service';
import { success, fail, notFound, paginate } from '../utils/response';

@Controller('/order')
export class OrderController {
  @Inject()
  orderService: OrderService;

  @Inject()
  ctx: any;

  /**
   * 创建订单（需要登录）
   */
  @Post('/create')
  async create(
    @Body('homestayId') homestayId: number,
    @Body('homestayName') homestayName: string,
    @Body('roomTypeId') roomTypeId: number,
    @Body('roomTypeName') roomTypeName: string,
    @Body('checkinDate') checkinDate: string,
    @Body('checkoutDate') checkoutDate: string,
    @Body('guests') guests: number,
    @Body('nights') nights: number,
    @Body('totalPrice') totalPrice: number,
    @Body('remark') remark: string,
    @Body('cancellationPolicy') cancellationPolicy: string
  ) {
    const user = this.ctx.state.user;
    if (!user) return fail('请先登录', 401);

    if (!homestayId || !roomTypeId || !checkinDate || !checkoutDate) {
      return fail('订单信息不完整');
    }

    const data = await this.orderService.create({
      userId: user.id,
      homestayId,
      homestayName,
      roomTypeId,
      roomTypeName,
      checkinDate,
      checkoutDate,
      guests: guests || 1,
      nights,
      totalPrice,
      remark,
      cancellationPolicy,
    });
    return success(data, '下单成功');
  }

  /**
   * 订单列表（分页）
   */
  @Get('/list')
  async list(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
    @Query('status') status?: string
  ) {
    const result = await this.orderService.list({
      page: Number(page),
      pageSize: Number(pageSize),
      status,
    });
    return paginate(result.list, result.total, result.page, result.pageSize);
  }

  /**
   * 我的订单
   */
  @Get('/my-orders')
  async myOrders(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20
  ) {
    const user = this.ctx.state.user;
    if (!user) return fail('请先登录', 401);

    const result = await this.orderService.userOrders(user.id, Number(page), Number(pageSize));
    return paginate(result.list, result.total, result.page, result.pageSize);
  }

  /**
   * 订单详情
   */
  @Get('/detail')
  async detail(@Query('id') id: number) {
    if (!id) return fail('缺少订单ID');
    const data = await this.orderService.detail(Number(id));
    if (!data) return notFound('订单不存在');
    return success(data);
  }

  /**
   * 更新订单状态（确认/取消/退款）
   */
  @Put('/status')
  async updateStatus(
    @Query('id') id: number,
    @Body('status') status: string
  ) {
    if (!id || !status) return fail('缺少参数');
    const validStatuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'refunded'];
    if (!validStatuses.includes(status)) {
      return fail('无效的订单状态');
    }
    const data = await this.orderService.updateStatus(Number(id), status);
    if (!data) return notFound('订单不存在');
    return success(data, '状态更新成功');
  }

  /**
   * 删除订单
   */
  @Del('/delete')
  async delete(@Query('id') id: number) {
    if (!id) return fail('缺少订单ID');
    const data = await this.orderService.softDelete(Number(id));
    if (!data) return notFound('订单不存在');
    return success(null, '删除成功');
  }
}
