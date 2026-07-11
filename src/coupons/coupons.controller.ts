import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { CouponsService } from './coupons.service';

import { CreateCouponDto } from './dto/create-coupon.dto';

import { UpdateCouponDto } from './dto/update-coupon.dto';

import { Coupon } from './entities/coupon.entity';

@ApiTags('Coupons')
@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create coupon',
  })
  @ApiResponse({
    status: 201,
    description: 'Coupon created successfully',
    type: Coupon,
  })
  @ApiResponse({
    status: 400,
    description: 'Coupon code already exists',
  })
  async create(@Body() dto: CreateCouponDto): Promise<Coupon> {
    return this.couponsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all coupons',
  })
  @ApiResponse({
    status: 200,
    description: 'Coupons retrieved successfully',
    type: [Coupon],
  })
  async findAll(): Promise<Coupon[]> {
    return this.couponsService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get coupon detail by id',
  })
  @ApiParam({
    name: 'id',
    description: 'Coupon UUID',
    example: 'c2b8f5e2-2c4f-4c4b-9b3c-12aa22bb3344',
  })
  @ApiResponse({
    status: 200,
    description: 'Coupon found',
    type: Coupon,
  })
  @ApiResponse({
    status: 404,
    description: 'Coupon not found',
  })
  async findOne(@Param('id') id: string): Promise<Coupon> {
    return this.couponsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update coupon',
  })
  @ApiParam({
    name: 'id',
    description: 'Coupon UUID',
    example: 'c2b8f5e2-2c4f-4c4b-9b3c-12aa22bb3344',
  })
  @ApiResponse({
    status: 200,
    description: 'Coupon updated successfully',
    type: Coupon,
  })
  @ApiResponse({
    status: 404,
    description: 'Coupon not found',
  })
  async update(
    @Param('id') id: string,

    @Body() dto: UpdateCouponDto,
  ): Promise<Coupon> {
    return this.couponsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Deactivate coupon',
    description: 'Soft delete coupon by setting active status to false',
  })
  @ApiParam({
    name: 'id',
    description: 'Coupon UUID',
    example: 'c2b8f5e2-2c4f-4c4b-9b3c-12aa22bb3344',
  })
  @ApiResponse({
    status: 200,
    description: 'Coupon deactivated successfully',
    type: Coupon,
  })
  @ApiResponse({
    status: 404,
    description: 'Coupon not found',
  })
  async remove(@Param('id') id: string): Promise<Coupon> {
    return this.couponsService.remove(id);
  }
}
