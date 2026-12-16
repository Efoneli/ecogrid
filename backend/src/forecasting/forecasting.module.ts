import { Module } from '@nestjs/common';

import { ForecastingController } from './forecasting.controller.js';
import { ForecastingService } from './forecasting.service.js';

@Module({
  controllers: [ForecastingController],
  providers: [ForecastingService],
  exports: [ForecastingService],
})
export class ForecastingModule {}