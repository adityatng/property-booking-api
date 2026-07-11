import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

import { PropertyType } from '../../common/enums/property-type.enum';

export class PropertyFilterDto {
  @ApiPropertyOptional({
    example: 'Jakarta',
    description: 'Filter by property city',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    enum: PropertyType,
    example: PropertyType.HOTEL,
    description: 'Filter by property type',
  })
  @IsOptional()
  @IsEnum(PropertyType)
  type?: PropertyType;

  @ApiPropertyOptional({
    example: 4.5,
    minimum: 0,
    maximum: 5,
    description: 'Minimum property rating',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'minRating must be a number' })
  @Min(0)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({
    example: 750000,
    minimum: 0,
    description: 'Maximum room price per night',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'maxPrice must be a number' })
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({
    example: 2,
    minimum: 1,
    description: 'Minimum room capacity',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minCapacity?: number;

  @ApiPropertyOptional({
    type: Number,
    example: 1,
    default: 1,
    description: 'Page number',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    type: Number,
    example: 10,
    default: 10,
    description: 'Items per page',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}
