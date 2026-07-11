import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { DataSource, Repository } from 'typeorm';

import { Payment } from './entities/payment.entity';

import { Booking } from '../bookings/entities/booking.entity';

import { BookingStatus } from '../common/enums/booking-status.enum';

import { CreatePaymentDto } from './dto/create-payment.dto';

import { randomUUID } from 'crypto';
import { PaymentStatus } from '../common/enums/payment-status.enum';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,

    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreatePaymentDto): Promise<Payment> {
    return this.dataSource.transaction(async (manager) => {
      const booking = await manager.findOne(Booking, {
        where: {
          id: dto.bookingId,
        },

        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status !== BookingStatus.PENDING) {
        throw new BadRequestException('Only pending booking can be paid');
      }

      const existingPayment = await manager.findOne(Payment, {
        where: {
          bookingId: booking.id,
        },
      });

      if (existingPayment) {
        throw new BadRequestException('Payment already exists');
      }

      booking.status = BookingStatus.PAID;

      await manager.save(Booking, booking);

      const payment = manager.create(Payment, {
        paymentCode: this.generatePaymentCode(),

        bookingId: booking.id,

        booking,

        amount: booking.finalPrice,

        status: PaymentStatus.SUCCESS,
      });

      return manager.save(Payment, payment);
    });
  }

  async findOne(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: {
        id,
      },

      relations: {
        booking: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  private generatePaymentCode(): string {
    return `PAY-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  }
}
