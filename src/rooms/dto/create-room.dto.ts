import { ApiProperty } from '@nestjs/swagger';

import { Type } from 'class-transformer';

import { IsInt, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({
    example: 'Deluxe Room',
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 2,
    description: 'Maximum guest capacity',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacity!: number;

  @ApiProperty({
    example: 750000,
    description: 'Price per night',
  })
  @Type(() => Number)
  @IsNumber(
    {},
    {
      message: 'pricePerNight must be a number',
    },
  )
  @Min(0)
  pricePerNight!: number;

  @ApiProperty({
    example: 10,
    description: 'Total room units',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalUnit!: number;
}
