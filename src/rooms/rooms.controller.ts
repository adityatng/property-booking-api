import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { RoomsService } from './rooms.service';

import { CreateRoomDto } from './dto/create-room.dto';

@ApiTags('Rooms')
@Controller()
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post('properties/:propertyId/rooms')
  @ApiOperation({
    summary: 'Create room for property',
  })
  create(
    @Param('propertyId')
    propertyId: string,

    @Body()
    dto: CreateRoomDto,
  ) {
    return this.roomsService.create(propertyId, dto);
  }

  @Get('properties/:propertyId/rooms')
  @ApiOperation({
    summary: 'Get rooms by property',
  })
  findByProperty(
    @Param('propertyId')
    propertyId: string,
  ) {
    return this.roomsService.findByProperty(propertyId);
  }
}
