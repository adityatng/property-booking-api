import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';

import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { CreateBookingDto } from './dto/create-booking.dto';

import { BookingsService } from './bookings.service';

import { Booking } from './entities/booking.entity';

@ApiTags('Bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create booking',
  })
  @ApiResponse({
    status: 201,
    description: 'Booking created successfully',
    type: Booking,
  })
  async create(@Body() dto: CreateBookingDto): Promise<Booking> {
    return this.bookingsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all bookings',
    description: 'Retrieve all bookings ordered by latest created date',
  })
  @ApiResponse({
    status: 200,
    description: 'Bookings retrieved successfully',
    type: [Booking],
  })
  async findAll(): Promise<Booking[]> {
    return this.bookingsService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get booking detail by id',
  })
  @ApiParam({
    name: 'id',
    description: 'Booking UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Booking found',
    type: Booking,
  })
  async findOne(@Param('id') id: string): Promise<Booking> {
    return this.bookingsService.findOne(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({
    summary: 'Cancel booking by id',
  })
  async cancel(@Param('id') id: string): Promise<Booking> {
    return this.bookingsService.cancel(id);
  }
}
