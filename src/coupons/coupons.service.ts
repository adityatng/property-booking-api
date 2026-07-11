import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { Coupon } from './entities/coupon.entity';

import { CreateCouponDto } from './dto/create-coupon.dto';

import { UpdateCouponDto } from './dto/update-coupon.dto';
import { CouponType } from '../common/enums/coupon-type.enum';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private readonly repository: Repository<Coupon>,
  ) {}

  async create(dto: CreateCouponDto): Promise<Coupon> {
    const existing = await this.repository.findOne({
      where: {
        code: dto.code,
      },
    });

    if (existing) {
      throw new BadRequestException('Coupon code already exists');
    }

    const coupon = this.repository.create({
      ...dto,

      active: dto.active ?? true,
    });

    return this.repository.save(coupon);
  }

  async findAll(): Promise<Coupon[]> {
    return this.repository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Coupon> {
    const coupon = await this.repository.findOne({
      where: {
        id,
      },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    return coupon;
  }

  async findByCode(code: string): Promise<Coupon> {
    const coupon = await this.repository.findOne({
      where: {
        code,
        active: true,
      },
    });

    if (!coupon) {
      throw new BadRequestException('Invalid coupon code');
    }

    return coupon;
  }

  async update(id: string, dto: UpdateCouponDto): Promise<Coupon> {
    const coupon = await this.findOne(id);

    Object.assign(coupon, dto);

    return this.repository.save(coupon);
  }

  async remove(id: string): Promise<Coupon> {
    const coupon = await this.findOne(id);

    coupon.active = false;

    return this.repository.save(coupon);
  }

  /**
   * Calculate discount based on coupon rule
   *
   * PERCENTAGE:
   * value = percent
   *
   * FIXED:
   * value = amount
   */
  validateAndCalculate(coupon: Coupon, transactionAmount: number): number {
    if (transactionAmount < coupon.minimumTransaction) {
      throw new BadRequestException(
        `Minimum transaction for ${coupon.code} is ${coupon.minimumTransaction}`,
      );
    }

    switch (coupon.type) {
      case CouponType.PERCENTAGE: {
        const discount = transactionAmount * (coupon.value / 100);

        if (coupon.maxDiscount) {
          return Math.min(discount, coupon.maxDiscount);
        }

        return discount;
      }

      case CouponType.FIXED: {
        return Math.min(coupon.value, transactionAmount);
      }

      default:
        throw new BadRequestException('Invalid coupon type');
    }
  }
}
