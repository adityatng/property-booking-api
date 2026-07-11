import { ApiProperty } from '@nestjs/swagger';

import { IsUUID } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({
    example: 'uuid-booking-id',
  })
  @IsUUID()
  bookingId!: string;
}
