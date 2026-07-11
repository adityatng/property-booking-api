import { BadRequestException, Injectable } from '@nestjs/common';

import { CouponsService } from '../../coupons/coupons.service';

export interface PricingResult {
  totalNights: number;

  subtotal: number;

  automaticDiscount: number;

  couponDiscount: number;

  finalPrice: number;
}

@Injectable()
export class PricingStrategy {
  constructor(private readonly couponsService: CouponsService) {}

  async calculate(
    pricePerNight: number,
    checkInDate: Date,
    checkOutDate: Date,
    couponCode?: string,
  ): Promise<PricingResult> {
    if (pricePerNight <= 0) {
      throw new BadRequestException('Invalid room price');
    }

    const totalNights = this.calculateTotalNights(checkInDate, checkOutDate);

    const subtotal = pricePerNight * totalNights;

    const automaticDiscount = this.calculateAutomaticDiscount(
      subtotal,
      totalNights,
    );

    const amountAfterAutomaticDiscount = subtotal - automaticDiscount;

    const couponDiscount = await this.calculateCouponDiscount(
      couponCode,
      amountAfterAutomaticDiscount,
    );

    const finalPrice = Math.max(
      amountAfterAutomaticDiscount - couponDiscount,
      0,
    );

    return {
      totalNights,

      subtotal,

      automaticDiscount,

      couponDiscount,

      finalPrice,
    };
  }

  private calculateTotalNights(checkInDate: Date, checkOutDate: Date): number {
    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const totalNights = Math.ceil(
      (checkOutDate.getTime() - checkInDate.getTime()) / millisecondsPerDay,
    );

    if (Number.isNaN(totalNights) || totalNights <= 0) {
      throw new BadRequestException(
        'Check-out date must be after check-in date',
      );
    }

    return totalNights;
  }

  /**
   * Mandatory Rule:
   * Stay >= 3 nights
   * discount 10%
   */
  private calculateAutomaticDiscount(
    subtotal: number,
    totalNights: number,
  ): number {
    if (totalNights >= 3) {
      return subtotal * 0.1;
    }

    return 0;
  }

  private async calculateCouponDiscount(
    couponCode: string | undefined,
    transactionAmount: number,
  ): Promise<number> {
    if (!couponCode) {
      return 0;
    }

    const coupon = await this.couponsService.findByCode(couponCode);

    return this.couponsService.validateAndCalculate(coupon, transactionAmount);
  }
}
