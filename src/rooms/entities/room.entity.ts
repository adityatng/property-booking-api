import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Property } from '../../properties/entities/property.entity';
import { Booking } from '../../bookings/entities/booking.entity';

const decimalTransformer = {
  to(value: number): number {
    return value;
  },

  from(value: string): number {
    return Number(value);
  },
};

@Entity('rooms')
@Index(['propertyId', 'name'], {
  unique: true,
})
@Index(['propertyId'])
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'property_id',
    type: 'uuid',
  })
  propertyId!: string;

  @Column({
    length: 150,
  })
  name!: string;

  @Column({
    type: 'int',
  })
  capacity!: number;

  @Column({
    name: 'price_per_night',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  pricePerNight!: number;

  @Column({
    name: 'total_unit',
    type: 'int',
  })
  totalUnit!: number;

  @Column({
    name: 'available_unit',
    type: 'int',
  })
  availableUnit!: number;

  @ManyToOne(() => Property, (property) => property.rooms, {
    nullable: false,
    eager: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'property_id',
  })
  property!: Property;

  @OneToMany(() => Booking, (booking) => booking.room)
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
