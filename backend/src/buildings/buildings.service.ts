import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { sql } from 'drizzle-orm';

import { DatabaseService } from '../database/database.provider.js';
import { roundNumber } from '../common/utils/period.util.js';

@Injectable()
export class BuildingsService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  async findAll(days: number = 1, type?: string) {
    const typeFilter = type
      ? sql`WHERE b.building_type = ${type}`
      : sql``;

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
            l.latest_timestamp -
            (${days}::int * INTERVAL '1 day')
          AND e.timestamp <= l.latest_timestamp
      ),

      device_summary AS (
        SELECT
          building_id,
          COUNT(*)::int AS device_count,
          BOOL_OR(has_solar) AS has_solar,
          BOOL_OR(has_generator) AS has_generator,
          SUM(solar_capacity_kw) AS solar_capacity_kw
        FROM devices
        GROUP BY building_id
      ),

      energy_summary AS (
        SELECT
          d.building_id,

          SUM(f.demand_kwh) AS demand_kwh,

          SUM(f.consumption_kwh)
            AS consumption_kwh,

          SUM(f.solar_used_kwh) AS solar_used_kwh,

          SUM(f.unmet_demand_kwh)
            AS unmet_demand_kwh,

          COUNT(*) FILTER (WHERE f.is_anomaly)::int
            AS anomaly_count

        FROM filtered f
        JOIN devices d ON f.device_id = d.id
        GROUP BY d.building_id
      )

      SELECT
        b.id,
        b.name,
        b.building_type,
        b.community_id,

        COALESCE(ds.device_count, 0)
          AS device_count,

        COALESCE(ds.has_solar, false)
          AS has_solar,

        COALESCE(ds.has_generator, false)
          AS has_generator,

        COALESCE(ds.solar_capacity_kw, 0)
          AS solar_capacity_kw,

        COALESCE(es.demand_kwh, 0)
          AS demand_kwh,

        COALESCE(es.consumption_kwh, 0)
          AS consumption_kwh,

        COALESCE(es.solar_used_kwh, 0)
          AS solar_used_kwh,

        COALESCE(es.unmet_demand_kwh, 0)
          AS unmet_demand_kwh,

        COALESCE(es.anomaly_count, 0)
          AS anomaly_count

      FROM buildings b
      LEFT JOIN device_summary ds
        ON ds.building_id = b.id
      LEFT JOIN energy_summary es
        ON es.building_id = b.id

      ${typeFilter}

      ORDER BY b.name ASC
    `);

    return result.rows.map((row) => {
      const demand = Number(row.demand_kwh);

      const consumption = Number(
        row.consumption_kwh,
      );

      const solarUsed = Number(row.solar_used_kwh);

      return {
        id: row.id,
        name: row.name,
        buildingType: row.building_type,
        communityId: row.community_id,
        deviceCount: Number(row.device_count),
        hasSolar: row.has_solar,
        hasGenerator: row.has_generator,

        solarCapacityKw: roundNumber(
          row.solar_capacity_kw,
        ),

        metrics: {
          demandKwh: roundNumber(demand),
          consumptionKwh: roundNumber(consumption),
          solarUsedKwh: roundNumber(solarUsed),

          unmetDemandKwh: roundNumber(
            row.unmet_demand_kwh,
          ),

          anomalyCount: Number(row.anomaly_count),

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
        },
      };
    });
  }

  async findOne(id: string, days: number = 1) {
    const buildings = await this.findAll(days);

    const building = buildings.find(
      (item) => item.id === id,
    );

    if (!building) {
      throw new NotFoundException(
        `Building ${id} not found`,
      );
    }

    const devices = await this.database.db.execute(sql`
      SELECT
        id,
        building_id,
        base_load_kw,
        peak_load_kw,
        has_solar,
        solar_capacity_kw,
        has_generator,
        last_seen_at

      FROM devices
      WHERE building_id = ${id}
      ORDER BY id
    `);

    return {
      ...building,

      period: days === 1 ? '24h' : `${days}d`,

      dataSource: 'historical_simulation',

      devices: devices.rows.map((row) => ({
        id: row.id,
        buildingId: row.building_id,
        baseLoadKw: roundNumber(row.base_load_kw),
        peakLoadKw: roundNumber(row.peak_load_kw),
        hasSolar: row.has_solar,
        solarCapacityKw: roundNumber(
          row.solar_capacity_kw,
        ),
        hasGenerator: row.has_generator,
        lastSeenAt: row.last_seen_at,
      })),
    };
  }
}
