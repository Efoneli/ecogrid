import { Controller, Get, Query } from '@nestjs/common';

import { AnalyticsService } from './analytics.service.js';
import { parsePeriod } from '../common/utils/period.util.js';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('consumption')
  getConsumption(@Query('period') period = '24h') {
    return this.analyticsService.getConsumption(parsePeriod(period));
  }

  @Get('sources')
  getSources(@Query('period') period = '24h') {
    return this.analyticsService.getSources(parsePeriod(period));
  }

  @Get('building-types')
  getBuildingTypes(@Query('period') period = '24h') {
    return this.analyticsService.getBuildingTypes(parsePeriod(period));
  }

  @Get('trends')
  getTrends(@Query('period') period: string = '24h') {
    return this.analyticsService.getTrends(period);
  }
}
