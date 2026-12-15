import {
  Controller,
  Get,
  Query,
  BadRequestException,
} from '@nestjs/common';

import { DashboardService } from './dashboard.service.js';

@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
  ) {}

  @Get('summary')
  getSummary(
    @Query('period') period: string = '24h',
  ) {
    const periods: Record<string, number> = {
      '24h': 1,
      '7d': 7,
      '30d': 30,
      '90d': 90,
    };

    if (!Object.hasOwn(periods, period)) {
      throw new BadRequestException(
        'Period must be 24h, 7d, 30d or 90d',
      );
    }

    return this.dashboardService.getSummary(
      periods[period],
    );
  }
}