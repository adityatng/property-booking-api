import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Booking } from '../../bookings/entities/booking.entity';
import { CouponType } from '../../common/enums/coupon-type.enum';

const decimalTransformer = {
  to(value: number): number {
    return value;
  },

  from(value: string): number {
    return Number(value);
  },
};

@Entity('coupons')
@Index(['code'], {
  unique: true,
})
@Index(['active'])
export class Coupon {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    length: 50,
    unique: true,
  })
  code!: string;

  @Column({
    type: 'enum',
    enum: CouponType,
  })
  type!: CouponType;

  /**
   * PERCENTAGE
   * value = 10 berarti 10%
   *
   * FIXED
   * value = 50000 berarti Rp50.000
   */
  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  value!: number;

  @Column({
    name: 'max_discount',
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  maxDiscount?: number;

  @Column({
    name: 'minimum_transaction',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  minimumTransaction!: number;

  @Column({
    default: true,
  })
  active!: boolean;

  /**
   * Booking yang menggunakan coupon ini.
   *
   * Booking tetap menyimpan snapshot:
   * - couponCode
   * - couponDiscount
   *
   * sehingga histori transaksi tidak berubah
   * walaupun coupon diubah atau dinonaktifkan.
   */
  @OneToMany(() => Booking, (booking) => booking.coupon)
  bookings!: Booking[];

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt!: Date;
}
