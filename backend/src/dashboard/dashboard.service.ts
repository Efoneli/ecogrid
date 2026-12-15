import { Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';

import { DatabaseService } from '../database/database.provider.js';

@Injectable()
export class DashboardService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  async getSummary(days: number = 1) {
    const result = await this.database.db.execute(sql`
      WITH latest AS (
        SELECT MAX(timestamp) AS latest_timestamp
        FROM energy_readings
        WHERE data_source = 'historical_simulation'
      ),

      filtered AS (
        SELECT e.*
        FROM energy_readings e
        CROSS JOIN latest l
        WHERE e.data_source = 'historical_simulation'
          AND e.timestamp >
            l.latest_timestamp - (${days}::int * INTERVAL '1 day')
          AND e.timestamp <= l.latest_timestamp
      ),

      community_power AS (
        SELECT
          timestamp,
          SUM(demand_kw) AS total_demand_kw
        FROM filtered
        GROUP BY timestamp
      )

      SELECT
        COALESCE(SUM(demand_kwh), 0)
          AS total_demand_kwh,

        COALESCE(SUM(consumption_kwh), 0)
          AS total_consumption_kwh,

        COALESCE(SUM(solar_generation_kwh), 0)
          AS solar_generation_kwh,

        COALESCE(SUM(solar_used_kwh), 0)
          AS solar_used_kwh,

        COALESCE(SUM(grid_energy_kwh), 0)
          AS grid_energy_kwh,

        COALESCE(SUM(generator_energy_kwh), 0)
          AS generator_energy_kwh,

        COALESCE(SUM(unmet_demand_kwh), 0)
          AS unmet_demand_kwh,

        COALESCE(
          AVG(
            CASE
              WHEN grid_available THEN 1.0
              ELSE 0
            END
          ) * 100, 0
        ) AS grid_availability,

        COALESCE(AVG(temperature_c), 0)
          AS average_temperature,

        COALESCE(
          (
            SELECT MAX(total_demand_kw)
            FROM community_power
          ), 0
        ) AS peak_demand_kw,

        COUNT(*) FILTER (WHERE is_anomaly)::int
          AS synthetic_anomalies,

        COUNT(DISTINCT device_id)::int
          AS reporting_devices,

        COUNT(*)::int AS total_readings,

        MIN(timestamp) AS period_start,

        MAX(timestamp) AS period_end

      FROM filtered
    `);

    const row = result.rows[0];

    const round = (value: unknown) =>
      Number(Number(value ?? 0).toFixed(2));

    const consumption = Number(
      row.total_consumption_kwh,
    );

    const demand = Number(
      row.total_demand_kwh,
    );

    const solarUsed = Number(
      row.solar_used_kwh,
    );

    const renewableShare =
      consumption > 0
        ? (solarUsed / consumption) * 100
        : 0;

    const energyReliability =
      demand > 0
        ? (consumption / demand) * 100
        : 0;

    return {
      period: days === 1 ? '24h' : `${days}d`,

      periodStart: row.period_start,
      periodEnd: row.period_end,

      dataSource: 'historical_simulation',

      metrics: {
        totalDemandKwh: round(demand),

        totalConsumptionKwh: round(consumption),

        solarGenerationKwh: round(
          row.solar_generation_kwh,
        ),

        solarUsedKwh: round(solarUsed),

        gridEnergyKwh: round(
          row.grid_energy_kwh,
        ),

        generatorEnergyKwh: round(
          row.generator_energy_kwh,
        ),

        unmetDemandKwh: round(
          row.unmet_demand_kwh,
        ),

        renewableShare: round(renewableShare),

        energyReliability: round(
          energyReliability,
        ),

        gridAvailability: round(
          row.grid_availability,
        ),

        averageTemperature: round(
          row.average_temperature,
        ),

        peakDemandKw: round(
          row.peak_demand_kw,
        ),

        syntheticAnomalies: Number(
          row.synthetic_anomalies,
        ),

        reportingDevices: Number(
          row.reporting_devices,
        ),

        totalReadings: Number(
          row.total_readings,
        ),
      },
    };
  }
}
