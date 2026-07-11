import { ApiProperty } from '@nestjs/swagger';

import { PropertyType } from '../../../common/enums/property-type.enum';

export class PropertyRoomResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  capacity!: number;

  @ApiProperty()
  pricePerNight!: number;

  @ApiProperty()
  totalUnit!: number;

  @ApiProperty()
  availableUnit!: number;
}

export class PropertyDetailResponse {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  city!: string;

  @ApiProperty()
  address!: string;

  @ApiProperty({
    enum: PropertyType,
  })
  type!: PropertyType;

  @ApiProperty()
  rating!: number;

  @ApiProperty({
    type: [PropertyRoomResponse],
  })
  rooms!: PropertyRoomResponse[];

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
