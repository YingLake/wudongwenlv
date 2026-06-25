import {
  Controller,
  Get,
  Post,
  Put,
  Del,
  Body,
  Query,
  Param,
  Inject,
} from '@midwayjs/core';
import { HomestayService } from '../service/homestay.service';
import { success, fail, notFound, paginate } from '../utils/response';

@Controller('/homestay')
export class HomestayController {
  @Inject()
  homestayService: HomestayService;

  @Get('/list')
  async list(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
    @Query('keyword') keyword?: string,
    @Query('starRating') starRating?: number,
    @Query('status') status?: number
  ) {
    const result = await this.homestayService.list({
      page: Number(page),
      pageSize: Number(pageSize),
      keyword,
      starRating,
      status,
    });
    return paginate(result.list, result.total, result.page, result.pageSize);
  }

  @Get('/detail')
  async detail(@Query('id') id: number) {
    if (!id) return fail('缺少民宿ID');
    const data = await this.homestayService.detail(Number(id));
    if (!data) return notFound('民宿不存在');
    return success(data);
  }

  @Post('/create')
  async create(
    @Body('name') name: string,
    @Body('description') description: string,
    @Body('address') address: string,
    @Body('coverImage') coverImage: string,
    @Body('images') images: string,
    @Body('phone') phone: string,
    @Body('starRating') starRating: number,
    @Body('amenities') amenities: Record<string, boolean>
  ) {
    if (!name || !address) {
      return fail('民宿名称和地址不能为空');
    }
    const data = await this.homestayService.create({
      name,
      description,
      address,
      coverImage,
      images,
      phone,
      starRating,
      amenities,
    });
    return success(data, '创建成功');
  }

  @Put('/update')
  async update(
    @Query('id') id: number,
    @Body('name') name: string,
    @Body('description') description: string,
    @Body('address') address: string,
    @Body('coverImage') coverImage: string,
    @Body('phone') phone: string,
    @Body('starRating') starRating: number,
    @Body('status') status: number,
    @Body('amenities') amenities: Record<string, boolean>
  ) {
    if (!id) return fail('缺少民宿ID');
    const data = await this.homestayService.update(Number(id), {
      name,
      description,
      address,
      coverImage,
      phone,
      starRating,
      status,
      amenities,
    });
    if (!data) return notFound('民宿不存在');
    return success(data, '更新成功');
  }

  @Del('/delete')
  async delete(@Query('id') id: number) {
    if (!id) return fail('缺少民宿ID');
    const data = await this.homestayService.softDelete(Number(id));
    if (!data) return notFound('民宿不存在');
    return success(null, '删除成功');
  }
}
