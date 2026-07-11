import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { PropertyType } from '../../common/enums/property-type.enum';
import { Room } from '../../rooms/entities/room.entity';

const decimalTransformer = {
  to(value: number): number {
    return value;
  },

  from(value: string): number {
    return Number(value);
  },
};

@Entity('properties')
@Index(['name', 'city', 'address'], { unique: true })
@Index(['city'])
@Index(['type'])
@Index(['rating'])
export class Property {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    length: 150,
  })
  name!: string;

  @Column({
    length: 100,
  })
  city!: string;

  @Column({
    type: 'text',
  })
  address!: string;

  @Column({
    type: 'enum',
    enum: PropertyType,
  })
  type!: PropertyType;

  @Column({
    type: 'decimal',
    precision: 2,
    scale: 1,
    transformer: decimalTransformer,
  })
  rating!: number;

  /**
   * One Property memiliki banyak Room
   */
  @OneToMany(() => Room, (room) => room.property, {
    cascade: false,
  })
  rooms!: Room[];

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt!: Date;
}
