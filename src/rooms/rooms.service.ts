import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { MoreThan, Repository } from 'typeorm';

import { Room } from './entities/room.entity';

import { Property } from '../properties/entities/property.entity';

import { CreateRoomDto } from './dto/create-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,

    @InjectRepository(Property)
    private readonly propertyRepository: Repository<Property>,
  ) {}

  async create(propertyId: string, dto: CreateRoomDto): Promise<Room> {
    const property = await this.propertyRepository.findOne({
      where: {
        id: propertyId,
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const existingRoom = await this.roomRepository.findOne({
      where: {
        name: dto.name,
        property: {
          id: propertyId,
        },
      },
    });

    if (existingRoom) {
      throw new ConflictException('Room already exists in this property');
    }

    const room = this.roomRepository.create({
      name: dto.name,

      capacity: dto.capacity,

      pricePerNight: dto.pricePerNight,

      totalUnit: dto.totalUnit,

      availableUnit: dto.totalUnit,

      property,
    });

    return this.roomRepository.save(room);
  }

  async findByProperty(propertyId: string): Promise<Room[]> {
    const property = await this.propertyRepository.findOne({
      where: {
        id: propertyId,
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return this.roomRepository.find({
      where: {
        property: {
          id: propertyId,
        },

        availableUnit: MoreThan(0),
      },

      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Room> {
    const room = await this.roomRepository.findOne({
      where: {
        id,
      },

      relations: {
        property: true,
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return room;
  }
}
