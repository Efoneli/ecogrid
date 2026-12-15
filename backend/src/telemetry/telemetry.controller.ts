import { Controller, Get } from '@nestjs/common';

import { TelemetryService } from './telemetry.service.js';
import { MqttService } from './mqtt.service.js';

@Controller('telemetry')
export class TelemetryController {
  constructor(
    private readonly telemetryService: TelemetryService,
    private readonly mqttService: MqttService,
  ) {}

  @Get('latest')
  getLatest() {
    return this.telemetryService.getLatest();
  }

  @Get('stats')
  getStats() {
    return this.telemetryService.getStats();
  }

  @Get('mqtt/status')
  getMqttStatus() {
    return this.mqttService.getStatus();
  }
}