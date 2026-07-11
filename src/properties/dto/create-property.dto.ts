import { ApiProperty } from '@nestjs/swagger';

import { Type } from 'class-transformer';

import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { PropertyType } from '../../common/enums/property-type.enum';

export class CreatePropertyDto {
  @ApiProperty({
    example: 'Hotel Indonesia',
    description: 'Property name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @ApiProperty({
    example: 'Jakarta',
    description: 'Property city',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  city!: string;

  @ApiProperty({
    example: 'Jl. Sudirman No. 1',
    description: 'Full property address',
  })
  @IsString()
  @IsNotEmpty()
  address!: string;

  @ApiProperty({
    enum: PropertyType,
    example: PropertyType.HOTEL,
  })
  @IsEnum(PropertyType)
  type!: PropertyType;

  @ApiProperty({
    example: 4.5,
    description: 'Rating between 0 and 5',
  })
  @Type(() => Number)
  @IsNumber(
    {
      maxDecimalPlaces: 1,
    },
    {
      message: 'rating must have maximum 1 decimal place',
    },
  )
  @Min(0)
  @Max(5)
  rating!: number;
}
