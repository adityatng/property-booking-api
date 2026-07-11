import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({
    example: 'aditya',
  })
  @IsString({
    message: 'customerName must be a string',
  })
  @IsNotEmpty({
    message: 'customerName is required',
  })
  @MaxLength(100)
  customerName!: string;

  @ApiProperty({
    example: 'aditya@example.com',
  })
  @IsEmail(
    {},
    {
      message: 'customerEmail must be a valid email',
    },
  )
  @IsNotEmpty({
    message: 'customerEmail is required',
  })
  @MaxLength(150)
  customerEmail!: string;

  @ApiProperty({
    example: 'c2b8f5e2-2c4f-4c4b-9b3c-12aa22bb3344',
    description: 'Room UUID',
  })
  @IsUUID('4', {
    message: 'roomId must be a valid UUID',
  })
  roomId!: string;

  @ApiProperty({
    example: '2026-08-01',
    description: 'Check-in date',
  })
  @IsDateString(
    {},
    {
      message: 'checkInDate must be a valid ISO 8601 date string',
    },
  )
  checkInDate!: string;

  @ApiProperty({
    example: '2026-08-05',
    description: 'Check-out date',
  })
  @IsDateString(
    {},
    {
      message: 'checkOutDate must be a valid ISO 8601 date string',
    },
  )
  checkOutDate!: string;

  @ApiPropertyOptional({
    example: 'NEWUSER10',
    description: 'Coupon code',
  })
  @IsOptional()
  @IsString({
    message: 'couponCode must be a string',
  })
  @MaxLength(50)
  couponCode?: string;
}
