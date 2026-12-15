import { Module } from '@nestjs/common';

import { TelemetryController } from './telemetry.controller.js';
import { TelemetryService } from './telemetry.service.js';
import { MqttService } from './mqtt.service.js';

@Module({
  controllers: [TelemetryController],

  providers: [
    TelemetryService,
    MqttService,
  ],

  exports: [
    TelemetryService,
    MqttService,
  ],
})
export class TelemetryModule {}