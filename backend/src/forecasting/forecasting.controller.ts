
import {
  BadRequestException,
  Controller,
  Get,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';

import { ForecastingService } from './forecasting.service.js';

@Controller('forecasting')
export class ForecastingController {
  constructor(
    private readonly forecastingService:
      ForecastingService,
  ) {}

  @Get('summary')
  getSummary() {
    return this.forecastingService.getSummary();
  }

  @Get('predictions')
  getPredictions() {
    return this.forecastingService.getPredictions();
  }

  @Get('models')
  getModels() {
    return this.forecastingService.getModels();
  }

  @Get('features')
  getFeatures() {
    return this.forecastingService.getFeatures();
  }

  @Get('evaluation')
  async getEvaluation(
    @Query(
      'window',
      new DefaultValuePipe(1),
      ParseIntPipe,
    )
    window: number,
  ) {
    if (window < 1) {
      throw new BadRequestException(
        'Window must be a positive integer',
      );
    }

    const result =
      await this.forecastingService.getEvaluation(
        window,
      );

    if (window > result.testWindows) {
      throw new BadRequestException(
        `Window must be between 1 and ${result.testWindows}`,
      );
    }

    return result;
  }

  @Get('validation')
  getValidation() {
    return this.forecastingService.getValidation();
  }
}