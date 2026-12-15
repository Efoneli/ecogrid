import { Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';

import { DatabaseService } from '../database/database.provider.js';
import { roundNumber } from '../common/utils/period.util.js';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  private historicalWindow(days: number) {
    return sql`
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
            l.latest_timestamp -
            (${days}::int * INTERVAL '1 day')
          AND e.timestamp <= l.latest_timestamp
      )
    `;
  }

  async getConsumption(days: number) {
    const interval = days === 1 ? 'hour' : 'day';

    const result = await this.database.db.execute(sql`
      ${this.historicalWindow(days)}

      SELECT
        DATE_TRUNC(
          ${interval},
          timestamp AT TIME ZONE 'Africa/Lagos'
        ) AS bucket,

        SUM(demand_kwh) AS demand_kwh,
        SUM(consumption_kwh) AS consumption_kwh,
        SUM(solar_generation_kwh) AS solar_generation_kwh,
        SUM(solar_used_kwh) AS solar_used_kwh,
        SUM(grid_energy_kwh) AS grid_energy_kwh,
        SUM(generator_energy_kwh) AS generator_energy_kwh,
        SUM(unmet_demand_kwh) AS unmet_demand_kwh,
        AVG(temperature_c) AS temperature_c

      FROM filtered
      GROUP BY bucket
      ORDER BY bucket ASC
    `);

    return {
      period: days === 1 ? '24h' : `${days}d`,
      granularity: interval,
      timezone: 'Africa/Lagos',
      dataSource: 'historical_simulation',

      data: result.rows.map((row) => ({
        timestamp: row.bucket,
        demandKwh: roundNumber(row.demand_kwh),
        consumptionKwh: roundNumber(
          row.consumption_kwh,
        ),
        solarGenerationKwh: roundNumber(
          row.solar_generation_kwh,
        ),
        solarUsedKwh: roundNumber(
          row.solar_used_kwh,
        ),
        gridEnergyKwh: roundNumber(
          row.grid_energy_kwh,
        ),
        generatorEnergyKwh: roundNumber(
          row.generator_energy_kwh,
        ),
        unmetDemandKwh: roundNumber(
          row.unmet_demand_kwh,
        ),
        temperatureC: roundNumber(
          row.temperature_c,
        ),
      })),
    };
  }

  async getSources(days: number) {
    const result = await this.database.db.execute(sql`
      ${this.historicalWindow(days)}

      SELECT
        COALESCE(SUM(grid_energy_kwh), 0)
          AS grid_energy,

        COALESCE(SUM(solar_used_kwh), 0)
          AS solar_energy,

        COALESCE(SUM(generator_energy_kwh), 0)
          AS generator_energy,

        COALESCE(SUM(consumption_kwh), 0)
          AS total_consumption,

        COALESCE(SUM(solar_generation_kwh), 0)
          AS solar_generation

      FROM filtered
    `);

    const row = result.rows[0];

    const total = Number(row.total_consumption);

    const sources = [
      {
        name: 'Grid',
        energyKwh: Number(row.grid_energy),
        renewable: false,
      },
      {
        name: 'Solar',
        energyKwh: Number(row.solar_energy),
        renewable: true,
      },
      {
        name: 'Generator',
        energyKwh: Number(row.generator_energy),
        renewable: false,
      },
    ];

    const solarGeneration = Number(
      row.solar_generation,
    );

    const solarUsed = Number(row.solar_energy);

    return {
      period: days === 1 ? '24h' : `${days}d`,
      dataSource: 'historical_simulation',

      totalConsumptionKwh: roundNumber(total),

      sources: sources.map((source) => ({
        ...source,
        energyKwh: roundNumber(source.energyKwh),
        percentage: total > 0
          ? roundNumber(
              (source.energyKwh / total) * 100,
            )
          : 0,
      })),

      solarUtilization: {
        generatedKwh: roundNumber(solarGeneration),
        usedKwh: roundNumber(solarUsed),
        unusedKwh: roundNumber(
          solarGeneration - solarUsed,
        ),
        utilizationRate: solarGeneration > 0
          ? roundNumber(
              (solarUsed / solarGeneration) * 100,
            )
          : 0,
      },
    };
  }

  async getBuildingTypes(days: number) {
    const result = await this.database.db.execute(sql`
      ${this.historicalWindow(days)}

      SELECT
        b.building_type,

        COUNT(DISTINCT b.id)::int
          AS building_count,

        COUNT(DISTINCT d.id)::int
          AS device_count,

        SUM(f.demand_kwh) AS demand_kwh,

        SUM(f.consumption_kwh) AS consumption_kwh,

        SUM(f.solar_used_kwh) AS solar_used_kwh,

        SUM(f.grid_energy_kwh) AS grid_energy_kwh,

        SUM(f.generator_energy_kwh)
          AS generator_energy_kwh,

        SUM(f.unmet_demand_kwh)
          AS unmet_demand_kwh,

        AVG(
          CASE WHEN f.grid_available
            THEN 1.0 ELSE 0
          END
        ) * 100 AS grid_availability

      FROM filtered f
      JOIN devices d ON f.device_id = d.id
      JOIN buildings b ON d.building_id = b.id

      GROUP BY b.building_type
      ORDER BY consumption_kwh DESC
    `);

    return {
      period: days === 1 ? '24h' : `${days}d`,
      dataSource: 'historical_simulation',

      data: result.rows.map((row) => {
        const consumption = Number(
          row.consumption_kwh,
        );

        const demand = Number(row.demand_kwh);

        const solarUsed = Number(row.solar_used_kwh);

        const buildings = Number(row.building_count);

        return {
          buildingType: row.building_type,
          buildingCount: buildings,
          deviceCount: Number(row.device_count),

          demandKwh: roundNumber(demand),

          consumptionKwh: roundNumber(consumption),

          averageConsumptionPerBuildingKwh:
            buildings > 0
              ? roundNumber(consumption / buildings)
              : 0,

          solarUsedKwh: roundNumber(solarUsed),

          gridEnergyKwh: roundNumber(
            row.grid_energy_kwh,
          ),

          generatorEnergyKwh: roundNumber(
            row.generator_energy_kwh,
          ),

          unmetDemandKwh: roundNumber(
            row.unmet_demand_kwh,
          ),

          renewableShare: consumption > 0
            ? roundNumber(
                (solarUsed / consumption) * 100,
              )
            : 0,

          energyReliability: demand > 0
            ? roundNumber(
                (consumption / demand) * 100,
              )
            : 0,

          gridAvailability: roundNumber(
            row.grid_availability,
          ),
        };
      }),
    };
  }

  async getTrends(period: string = '24h') {
  const configurations = {
    '24h': {
      hours: 24,
      bucket: '15 minutes',
    },
    '7d': {
      hours: 168,
      bucket: '1 hour',
    },
    '30d': {
      hours: 720,
      bucket: '1 day',
    },
    '90d': {
      hours: 2160,
      bucket: '1 day',
    },
  } as const;

  const selectedPeriod =
    Object.prototype.hasOwnProperty.call(
      configurations,
      period,
    )
      ? (period as keyof typeof configurations)
      : '24h';

  const config = configurations[selectedPeriod];

  const result = await this.database.db.execute(sql`
    WITH bounds AS (
      SELECT
        MAX(timestamp) AS end_time
      FROM energy_readings
      WHERE data_source = 'historical_simulation'
    ),

    interval_readings AS (
      SELECT
        er.timestamp,

        SUM(er.demand_kwh) AS demand_kwh,

        SUM(er.consumption_kwh) AS consumption_kwh,

        SUM(er.demand_kw) AS community_demand_kw,

        SUM(er.solar_generation_kwh)
          AS solar_generation_kwh,

        SUM(er.solar_used_kwh) AS solar_used_kwh,

        SUM(er.grid_energy_kwh) AS grid_energy_kwh,

        SUM(er.generator_energy_kwh)
          AS generator_energy_kwh,

        SUM(er.unmet_demand_kwh)
          AS unmet_demand_kwh,

        COUNT(*) AS reading_count,

        COUNT(*) FILTER (
          WHERE er.grid_available = true
        ) AS grid_available_count

      FROM energy_readings er

      CROSS JOIN bounds b

      WHERE
        er.data_source = 'historical_simulation'

        AND er.timestamp >
          b.end_time -
          (${config.hours} * INTERVAL '1 hour')

        AND er.timestamp <= b.end_time

      GROUP BY er.timestamp
    ),

    aggregated AS (
      SELECT
        DATE_BIN(
          CAST(${config.bucket} AS interval),
          timestamp,
          TIMESTAMPTZ '2026-09-01 00:00:00+01'
        ) AS bucket_time,

        SUM(demand_kwh) AS demand_kwh,

        SUM(consumption_kwh) AS consumption_kwh,

        MAX(community_demand_kw) AS peak_demand_kw,

        SUM(solar_generation_kwh)
          AS solar_generation_kwh,

        SUM(solar_used_kwh) AS solar_used_kwh,

        SUM(grid_energy_kwh) AS grid_energy_kwh,

        SUM(generator_energy_kwh)
          AS generator_energy_kwh,

        SUM(unmet_demand_kwh) AS unmet_demand_kwh,

        SUM(reading_count) AS reading_count,

        SUM(grid_available_count)
          AS grid_available_count

      FROM interval_readings

      GROUP BY bucket_time
    )

    SELECT
      bucket_time AS "timestamp",

      ROUND(demand_kwh::numeric, 2)
        AS "demandKwh",

      ROUND(consumption_kwh::numeric, 2)
        AS "consumptionKwh",

      ROUND(peak_demand_kw::numeric, 2)
        AS "peakDemandKw",

      ROUND(solar_generation_kwh::numeric, 2)
        AS "solarGenerationKwh",

      ROUND(solar_used_kwh::numeric, 2)
        AS "solarUsedKwh",

      ROUND(grid_energy_kwh::numeric, 2)
        AS "gridEnergyKwh",

      ROUND(generator_energy_kwh::numeric, 2)
        AS "generatorEnergyKwh",

      ROUND(unmet_demand_kwh::numeric, 2)
        AS "unmetDemandKwh",

      ROUND(
        (
          100.0 * grid_available_count /
          NULLIF(reading_count, 0)
        )::numeric,
        2
      ) AS "gridAvailability",

      ROUND(
        (
          100.0 * consumption_kwh /
          NULLIF(demand_kwh, 0)
        )::numeric,
        2
      ) AS "energyReliability"

    FROM aggregated

    ORDER BY bucket_time ASC
  `);

  const data = result.rows.map((row) => ({
    timestamp: row.timestamp,

    demandKwh: Number(row.demandKwh),

    consumptionKwh: Number(row.consumptionKwh),

    peakDemandKw: Number(row.peakDemandKw),

    solarGenerationKwh:
      Number(row.solarGenerationKwh),

    solarUsedKwh: Number(row.solarUsedKwh),

    gridEnergyKwh: Number(row.gridEnergyKwh),

    generatorEnergyKwh:
      Number(row.generatorEnergyKwh),

    unmetDemandKwh: Number(row.unmetDemandKwh),

    gridAvailability:
      row.gridAvailability === null
        ? null
        : Number(row.gridAvailability),

    energyReliability:
      row.energyReliability === null
        ? null
        : Number(row.energyReliability),
  }));

  return {
    period: selectedPeriod,
    aggregation: config.bucket,
    dataSource: 'historical_simulation',
    count: data.length,
    data,
  };
}
}
