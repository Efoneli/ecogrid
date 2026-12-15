import { Module } from '@nestjs/common';

import { AppController } from './app.controller.js';

import { DatabaseModule } from './database/database.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { AnalyticsModule } from './analytics/analytics.module.js';
import { BuildingsModule } from './buildings/buildings.module.js';
import { DevicesModule } from './devices/devices.module.js';
import { TelemetryModule } from './telemetry/telemetry.module.js';

@Module({
  imports: [
    DatabaseModule,
    DashboardModule,
    AnalyticsModule,
    BuildingsModule,
    DevicesModule,
    TelemetryModule,
  ],

  controllers: [AppController],
})
export class AppModule {}