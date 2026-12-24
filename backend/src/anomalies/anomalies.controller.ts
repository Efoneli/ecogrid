
import {
  Controller,
  Get,
  Query,
  Param,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';

import { AnomaliesService } from
  './anomalies.service.js';

import type {
  AnomalySeverity,
  AnomalyBuildingType,
} from './anomalies.types.js';

@Controller('anomalies')
export class AnomaliesController {
  constructor(
    private readonly anomaliesService:
      AnomaliesService,
  ) {}

  @Get('summary')
  getSummary() {
    return this.anomaliesService.getSummary();
  }

  @Get('trends')
  getTrends() {
    return this.anomaliesService.getTrends();
  }

  @Get('distribution')
  getDistribution() {
    return this.anomaliesService
      .getDistribution();
  }

  @Get('models')
  getModels() {
    return this.anomaliesService.getModels();
  }

  @Get('evaluation')
  getEvaluation() {
    return this.anomaliesService
      .getEvaluation();
  }

  @Get('devices')
  getDevices() {
    return this.anomaliesService.getDevices();
  }

  @Get()
  getAnomalies(
    @Query('page') page = '1',
    @Query('limit') limit = '20',

    @Query('deviceId')
    deviceId?: string,

    @Query('buildingType')
    buildingType?: string,

    @Query('severity')
    severity?: string,

    @Query('anomalyType')
    anomalyType?: string,

    @Query('startDate')
    startDate?: string,

    @Query('endDate')
    endDate?: string,
  ) {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (
      !Number.isInteger(parsedPage) ||
      parsedPage < 1
    ) {
      throw new BadRequestException(
        'page must be a positive integer',
      );
    }

    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > 100
    ) {
      throw new BadRequestException(
        'limit must be between 1 and 100',
      );
    }

    if (
      severity &&
      !['low', 'medium', 'high']
        .includes(severity)
    ) {
      throw new BadRequestException(
        'Invalid severity',
      );
    }

    if (
      buildingType &&
      !['household', 'school', 'business']
        .includes(buildingType)
    ) {
      throw new BadRequestException(
        'Invalid building type',
      );
    }

    return this.anomaliesService.getAnomalies({
      page: parsedPage,
      limit: parsedLimit,
      deviceId,

      buildingType:
        buildingType as
          AnomalyBuildingType | undefined,

      severity:
        severity as
          AnomalySeverity | undefined,

      anomalyType,
      startDate,
      endDate,
    });
  }

  @Get(':id')
  getAnomalyById(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.anomaliesService
      .getAnomalyById(id);
  }
}
