import {
  Controller,
  Get,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';

import { BuildingsService } from './buildings.service.js';
import { parsePeriod } from '../common/utils/period.util.js';

@Controller('buildings')
export class BuildingsController {
  constructor(
    private readonly buildingsService: BuildingsService,
  ) {}

  @Get()
  findAll(
    @Query('period') period = '24h',
    @Query('type') type?: string,
  ) {
    const allowedTypes = [
      'household',
      'school',
      'business',
    ];

    if (type && !allowedTypes.includes(type)) {
      throw new BadRequestException(
        'Invalid building type',
      );
    }

    return this.buildingsService.findAll(
      parsePeriod(period),
      type,
    );
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Query('period') period = '24h',
  ) {
    return this.buildingsService.findOne(
      id,
      parsePeriod(period),
    );
  }
}