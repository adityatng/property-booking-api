import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Room } from '../../rooms/entities/room.entity';
import { Coupon } from '../../coupons/entities/coupon.entity';
import { Payment } from '../../payments/entities/payment.entity';

import { BookingStatus } from '../../common/enums/booking-status.enum';

const decimalTransformer = {
  to(value: number): number {
    return value;
  },

  from(value: string): number {
    return Number(value);
  },
};

@Entity('bookings')
@Index(['bookingCode'], { unique: true })
@Index(['customerEmail', 'status'])
@Index(['roomId'])
@Index(['couponId'])
@Index(['status'])
@Index(['createdAt'])
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'booking_code',
    length: 50,
    unique: true,
  })
  bookingCode!: string;

  @Column({
    name: 'customer_name',
    length: 100,
  })
  customerName!: string;

  @Column({
    name: 'customer_email',
    length: 150,
  })
  customerEmail!: string;

  // ==========================
  // ROOM
  // ==========================

  @Column({
    name: 'room_id',
    type: 'uuid',
  })
  roomId!: string;

  @ManyToOne(() => Room, (room) => room.bookings, {
    nullable: false,
    eager: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'room_id',
  })
  room!: Room;

  // ==========================
  // COUPON
  // ==========================

  @Column({
    name: 'coupon_id',
    type: 'uuid',
    nullable: true,
  })
  couponId?: string;

  @ManyToOne(() => Coupon, (coupon) => coupon.bookings, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'coupon_id',
  })
  coupon?: Coupon;

  /**
   * Snapshot coupon yang digunakan saat booking.
   * Tetap disimpan walaupun data coupon berubah.
   */
  @Column({
    name: 'coupon_code',
    length: 50,
    nullable: true,
  })
  couponCode?: string;

  // ==========================
  // BOOKING
  // ==========================

  @Column({
    name: 'check_in_date',
    type: 'date',
  })
  checkInDate!: Date;

  @Column({
    name: 'check_out_date',
    type: 'date',
  })
  checkOutDate!: Date;

  @Column({
    name: 'total_nights',
    type: 'int',
  })
  totalNights!: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  subtotal!: number;

  @Column({
    name: 'automatic_discount',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  automaticDiscount!: number;

  @Column({
    name: 'coupon_discount',
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  couponDiscount!: number;

  @Column({
    name: 'final_price',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  finalPrice!: number;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status!: BookingStatus;

  // ==========================
  // PAYMENT
  // ==========================

  @OneToOne(() => Payment, (payment) => payment.booking, {
    eager: false,
  })
  payment?: Payment;

  // ==========================
  // AUDIT
  // ==========================

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt!: Date;
}
