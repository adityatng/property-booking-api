import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { DataSource, Repository } from 'typeorm';

import { Room } from '../rooms/entities/room.entity';

import { CreateBookingDto } from './dto/create-booking.dto';

import { Booking } from './entities/booking.entity';

import { BookingStatus } from '../common/enums/booking-status.enum';

import { PricingStrategy } from './strategies/pricing.strategy';

import { randomUUID } from 'crypto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,

    private readonly pricingStrategy: PricingStrategy,

    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateBookingDto): Promise<Booking> {
    const checkIn = new Date(dto.checkInDate);

    const checkOut = new Date(dto.checkOutDate);

    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
      throw new BadRequestException('Invalid booking date');
    }

    if (checkOut <= checkIn) {
      throw new BadRequestException(
        'Check-out date must be after check-in date',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const room = await manager.findOne(Room, {
        where: {
          id: dto.roomId,
        },

        relations: {
          property: true,
        },

        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!room) {
        throw new NotFoundException('Room not found');
      }

      if (room.availableUnit <= 0) {
        throw new ConflictException('Room is unavailable');
      }

      const pricing = await this.pricingStrategy.calculate(
        room.pricePerNight,
        checkIn,
        checkOut,
        dto.couponCode,
      );

      const booking = manager.create(Booking, {
        bookingCode: this.generateBookingCode(),

        customerName: dto.customerName,

        customerEmail: dto.customerEmail,

        roomId: room.id,

        room,

        checkInDate: checkIn,

        checkOutDate: checkOut,

        totalNights: pricing.totalNights,

        subtotal: pricing.subtotal,

        automaticDiscount: pricing.automaticDiscount,

        couponCode: dto.couponCode,

        couponDiscount: pricing.couponDiscount,

        finalPrice: pricing.finalPrice,

        status: BookingStatus.PENDING,
      });

      room.availableUnit -= 1;

      await manager.save(Room, room);

      return manager.save(Booking, booking);
    });
  }
  async findAll(): Promise<Booking[]> {
    return this.bookingRepository.find({
      relations: {
        room: {
          property: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }
  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: {
        id,
      },

      relations: {
        room: {
          property: true,
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }
  async cancel(id: string): Promise<Booking> {
    return this.dataSource.transaction(async (manager) => {
      const booking = await manager.findOne(Booking, {
        where: {
          id,
        },

        relations: {
          room: true,
        },

        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status !== BookingStatus.PENDING) {
        throw new BadRequestException('Only pending booking can be cancelled');
      }

      const room = await manager.findOne(Room, {
        where: {
          id: booking.room.id,
        },

        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!room) {
        throw new NotFoundException('Room not found');
      }

      booking.status = BookingStatus.CANCELLED;

      room.availableUnit = Math.min(room.availableUnit + 1, room.totalUnit);

      await manager.save(Room, room);

      return manager.save(Booking, booking);
    });
  }

  private generateBookingCode(): string {
    const timestamp = Date.now().toString().slice(-8);

    const random = randomUUID().split('-')[0].toUpperCase();

    return `BOOK-${timestamp}-${random}`;
  }
}
