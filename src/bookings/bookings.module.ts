import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';

import { Booking } from './entities/booking.entity';

import { Room } from '../rooms/entities/room.entity';

import { BookingsController } from './bookings.controller';

import { BookingsService } from './bookings.service';

import { PricingStrategy } from './strategies/pricing.strategy';

import { CouponsModule } from '../coupons/coupons.module';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, Room]), CouponsModule],

  controllers: [BookingsController],

  providers: [BookingsService, PricingStrategy],

  exports: [BookingsService],
})
export class BookingsModule {}
