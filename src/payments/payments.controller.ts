import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { PaymentsService } from './payments.service';

import { CreatePaymentDto } from './dto/create-payment.dto';

import { Payment } from './entities/payment.entity';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create payment',
    description: 'Create payment for a valid pending booking',
  })
  @ApiResponse({
    status: 201,
    description: 'Payment created successfully',
    type: Payment,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid payment request or booking status',
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found',
  })
  async create(@Body() dto: CreatePaymentDto): Promise<Payment> {
    return this.paymentsService.create(dto);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get payment detail by id',
  })
  @ApiParam({
    name: 'id',
    description: 'Payment UUID',
    example: 'c2b8f5e2-2c4f-4c4b-9b3c-12aa22bb3344',
  })
  @ApiResponse({
    status: 200,
    description: 'Payment detail retrieved successfully',
    type: Payment,
  })
  @ApiResponse({
    status: 404,
    description: 'Payment not found',
  })
  async findOne(@Param('id') id: string): Promise<Payment> {
    return this.paymentsService.findOne(id);
  }
}
