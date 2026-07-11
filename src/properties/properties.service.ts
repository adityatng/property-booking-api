import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { Property } from './entities/property.entity';

import { CreatePropertyDto } from './dto/create-property.dto';
import { PropertyFilterDto } from './dto/property-filter.dto';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(Property)
    private readonly propertyRepository: Repository<Property>,
  ) {}

  async create(dto: CreatePropertyDto): Promise<Property> {
    const existing = await this.propertyRepository.findOne({
      where: {
        name: dto.name,
        city: dto.city,
        address: dto.address,
      },
    });

    if (existing) {
      throw new ConflictException('Property already exists');
    }

    const property = this.propertyRepository.create(dto);

    return this.propertyRepository.save(property);
  }

  async findAll(filter?: PropertyFilterDto) {
    const {
      city,
      type,
      minRating,
      maxPrice,
      minCapacity,
      page = 1,
      limit = 10,
    } = filter ?? {};

    const query = this.propertyRepository
      .createQueryBuilder('property')
      .leftJoinAndSelect('property.rooms', 'room', 'room.availableUnit > 0')
      .distinct(true);

    if (city) {
      query.andWhere('property.city ILIKE :city', {
        city: `%${city}%`,
      });
    }

    if (type) {
      query.andWhere('property.type = :type', {
        type,
      });
    }

    if (minRating !== undefined) {
      query.andWhere('property.rating >= :minRating', {
        minRating,
      });
    }

    if (maxPrice !== undefined) {
      query.andWhere('room.pricePerNight <= :maxPrice', {
        maxPrice,
      });
    }

    if (minCapacity !== undefined) {
      query.andWhere('room.capacity >= :minCapacity', {
        minCapacity,
      });
    }

    query
      .orderBy('property.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await query.getManyAndCount();

    return {
      data: data.map((property) => this.mapListResponse(property)),

      meta: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Property> {
    const property = await this.propertyRepository.findOne({
      where: {
        id,
      },

      relations: {
        rooms: true,
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return property;
  }

  private mapListResponse(property: Property) {
    return {
      id: property.id,
      name: property.name,
      city: property.city,
      address: property.address,
      type: property.type,
      rating: Number(property.rating),
      availableRoomCount: property.rooms?.length ?? 0,
    };
  }
}
