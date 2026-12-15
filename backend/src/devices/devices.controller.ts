import {
  Controller,
  Get,
  Param,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';

import { DevicesService } from './devices.service.js';

@Controller('devices')
export class DevicesController {
  constructor(
    private readonly devicesService: DevicesService,
  ) {}

  @Get()
  findAll() {
    return this.devicesService.findAll();
  }

  @Get(':id/readings')
  getReadings(
    @Param('id') id: string,

    @Query(
      'limit',
      new DefaultValuePipe(96),
      ParseIntPipe,
    )
    limit: number,

    @Query('source')
    source = 'historical_simulation',
  ) {
    if (limit < 1 || limit > 10000) {
      throw new BadRequestException(
        'Limit must be between 1 and 10000',
      );
    }

    const allowedSources = [
      'historical_simulation',
      'live_simulation',
    ];

    if (!allowedSources.includes(source)) {
      throw new BadRequestException(
        'Invalid data source',
      );
    }

    return this.devicesService.getReadings(
      id,
      limit,
      source,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.devicesService.findOne(id);
  }
}