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
import { RoomTypeService } from '../service/room-type.service';
import { success, fail, notFound, paginate } from '../utils/response';

@Controller('/room-type')
export class RoomTypeController {
  @Inject()
  roomTypeService: RoomTypeService;

  @Get('/list')
  async list(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
    @Query('homestayId') homestayId?: number
  ) {
    const result = await this.roomTypeService.list({
      page: Number(page),
      pageSize: Number(pageSize),
      homestayId: homestayId ? Number(homestayId) : undefined,
    });
    return paginate(result.list, result.total, result.page, result.pageSize);
  }

  @Get('/by-homestay')
  async byHomestay(@Query('homestayId') homestayId: number) {
    if (!homestayId) return fail('缺少民宿ID');
    const list = await this.roomTypeService.listByHomestay(Number(homestayId));
    return success(list);
  }

  @Get('/detail')
  async detail(@Query('id') id: number) {
    if (!id) return fail('缺少房型ID');
    const data = await this.roomTypeService.detail(Number(id));
    if (!data) return notFound('房型不存在');
    return success(data);
  }

  @Post('/create')
  async create(
    @Body('homestayId') homestayId: number,
    @Body('name') name: string,
    @Body('description') description: string,
    @Body('coverImage') coverImage: string,
    @Body('maxGuests') maxGuests: number,
    @Body('bedType') bedType: string,
    @Body('basePrice') basePrice: number,
    @Body('area') area: number,
    @Body('quantity') quantity: number,
    @Body('amenities') amenities: string[]
  ) {
    if (!homestayId || !name || !basePrice) {
      return fail('所属民宿、房型名称和价格不能为空');
    }
    const data = await this.roomTypeService.create({
      homestayId,
      name,
      description,
      coverImage,
      maxGuests: maxGuests || 1,
      bedType,
      basePrice,
      area,
      quantity: quantity || 1,
      amenities,
    });
    return success(data, '创建成功');
  }

  @Put('/update')
  async update(
    @Query('id') id: number,
    @Body('name') name: string,
    @Body('description') description: string,
    @Body('basePrice') basePrice: number,
    @Body('maxGuests') maxGuests: number,
    @Body('quantity') quantity: number,
    @Body('amenities') amenities: string[]
  ) {
    if (!id) return fail('缺少房型ID');
    const data = await this.roomTypeService.update(Number(id), {
      name,
      description,
      basePrice,
      maxGuests,
      quantity,
      amenities,
    });
    if (!data) return notFound('房型不存在');
    return success(data, '更新成功');
  }

  @Del('/delete')
  async delete(@Query('id') id: number) {
    if (!id) return fail('缺少房型ID');
    const data = await this.roomTypeService.softDelete(Number(id));
    if (!data) return notFound('房型不存在');
    return success(null, '删除成功');
  }
}
