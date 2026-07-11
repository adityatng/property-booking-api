import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';

import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { CreatePropertyDto } from './dto/create-property.dto';

import { PropertyFilterDto } from './dto/property-filter.dto';

import { PropertiesService } from './properties.service';

import { Property } from './entities/property.entity';

@ApiTags('Properties')
@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  @ApiOperation({
    summary: 'Create property',
  })
  @ApiResponse({
    status: 201,
    description: 'Property created successfully',
    type: Property,
  })
  async create(@Body() dto: CreatePropertyDto): Promise<Property> {
    return this.propertiesService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get properties with filters and pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'Properties retrieved successfully',
  })
  async findAll(@Query() filter: PropertyFilterDto) {
    return this.propertiesService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get property detail',
  })
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
    example: '7d6f2b8e-6d2c-4a9a-8f9c-2e8d4f3a9c11',
  })
  @ApiResponse({
    status: 200,
    description: 'Property found',
  })
  @ApiResponse({
    status: 404,
    description: 'Property not found',
  })
  async findOne(@Param('id') id: string) {
    return this.propertiesService.findOne(id);
  }
}
