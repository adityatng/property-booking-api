import { ApiProperty } from '@nestjs/swagger';

import { PropertyType } from '../../../common/enums/property-type.enum';

export class PropertyListResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty({
    example: 'Hotel Indonesia',
  })
  name!: string;

  @ApiProperty({
    example: 'Jakarta',
  })
  city!: string;

  @ApiProperty({
    example: 'Jl. Sudirman No. 1',
  })
  address!: string;

  @ApiProperty({
    enum: PropertyType,
  })
  type!: PropertyType;

  @ApiProperty({
    example: 4.5,
  })
  rating!: number;

  @ApiProperty({
    example: 5,
  })
  availableRoomCount!: number;
}
