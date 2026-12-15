import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { sql } from 'drizzle-orm';

import { DatabaseService } from '../database/database.provider.js';
import { roundNumber } from '../common/utils/period.util.js';

@Injectable()
export class DevicesService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  private getStatus(lastSeenAt: unknown) {
    if (!lastSeenAt) {
      return 'inactive';
    }

    const lastSeen = new Date(
      String(lastSeenAt),
    ).getTime();

    if (!Number.isFinite(lastSeen)) {
      return 'inactive';
    }

    const elapsed = Date.now() - lastSeen;

    return elapsed >= 0 && elapsed <= 30000
      ? 'online'
      : 'offline';
  }

  async findAll() {
    const result = await this.database.db.execute(sql`
      SELECT
        d.id,
        d.building_id,
        d.base_load_kw,
        d.peak_load_kw,
        d.has_solar,
        d.solar_capacity_kw,
        d.has_generator,
        d.last_seen_at,

        b.name AS building_name,
        b.building_type,

        latest.timestamp AS latest_timestamp,
        latest.active_power_kw,
        latest.demand_kw,
        latest.voltage_v,
        latest.current_a,
        latest.power_factor,
        latest.temperature_c,
        latest.grid_available,
        latest.is_anomaly,
        latest.data_source

      FROM devices d
      JOIN buildings b ON d.building_id = b.id

      LEFT JOIN LATERAL (
        SELECT *
        FROM energy_readings e
        WHERE e.device_id = d.id
        ORDER BY
          CASE
            WHEN e.data_source = 'live_simulation'
            THEN 0 ELSE 1
          END,
          e.timestamp DESC
        LIMIT 1
      ) latest ON true

      ORDER BY d.id ASC
    `);

    return result.rows.map((row) => ({
      id: row.id,
      buildingId: row.building_id,
      buildingName: row.building_name,
      buildingType: row.building_type,

      status: this.getStatus(row.last_seen_at),

      lastSeenAt: row.last_seen_at,

      configuration: {
        baseLoadKw: roundNumber(row.base_load_kw),
        peakLoadKw: roundNumber(row.peak_load_kw),
        hasSolar: row.has_solar,

        solarCapacityKw: roundNumber(
          row.solar_capacity_kw,
        ),

        hasGenerator: row.has_generator,
      },

      latestReading: row.latest_timestamp
        ? {
            timestamp: row.latest_timestamp,

            activePowerKw: roundNumber(
              row.active_power_kw,
            ),

            demandKw: roundNumber(row.demand_kw),

            voltageV: roundNumber(row.voltage_v),

            currentA: roundNumber(row.current_a),

            powerFactor: roundNumber(
              row.power_factor,
              3,
            ),

            temperatureC: roundNumber(
              row.temperature_c,
            ),

            gridAvailable: row.grid_available,
            isAnomaly: row.is_anomaly,
            dataSource: row.data_source,
          }
        : null,
    }));
  }

  async findOne(id: string) {
    const devices = await this.findAll();

    const device = devices.find(
      (item) => item.id === id,
    );

    if (!device) {
      throw new NotFoundException(
        `Device ${id} not found`,
      );
    }

    return device;
  }

  async getReadings(
    id: string,
    limit: number = 96,
    source: string = 'historical_simulation',
  ) {
    await this.findOne(id);

    const result = await this.database.db.execute(sql`
      SELECT
        timestamp,
        voltage_v,
        current_a,
        power_factor,
        active_power_kw,
        demand_kw,
        demand_kwh,
        consumption_kwh,
        solar_generation_kwh,
        solar_used_kwh,
        grid_energy_kwh,
        generator_energy_kwh,
        unmet_demand_kwh,
        temperature_c,
        grid_available,
        is_anomaly,
        data_source

      FROM energy_readings
      WHERE device_id = ${id}
        AND data_source = ${source}

      ORDER BY timestamp DESC
      LIMIT ${limit}
    `);

    return {
      deviceId: id,
      dataSource: source,
      count: result.rows.length,

      data: result.rows.reverse().map((row) => ({
        timestamp: row.timestamp,

        voltageV: roundNumber(row.voltage_v),

        currentA: roundNumber(row.current_a),

        powerFactor: roundNumber(
          row.power_factor,
          3,
        ),

        activePowerKw: roundNumber(
          row.active_power_kw,
        ),

        demandKw: roundNumber(row.demand_kw),

        demandKwh: roundNumber(
          row.demand_kwh,
          4,
        ),

        consumptionKwh: roundNumber(
          row.consumption_kwh,
          4,
        ),

        solarGenerationKwh: roundNumber(
          row.solar_generation_kwh,
          4,
        ),

        solarUsedKwh: roundNumber(
          row.solar_used_kwh,
          4,
        ),

        gridEnergyKwh: roundNumber(
          row.grid_energy_kwh,
          4,
        ),

        generatorEnergyKwh: roundNumber(
          row.generator_energy_kwh,
          4,
        ),

        unmetDemandKwh: roundNumber(
          row.unmet_demand_kwh,
          4,
        ),

        temperatureC: roundNumber(
          row.temperature_c,
        ),

        gridAvailable: row.grid_available,
        isAnomaly: row.is_anomaly,
      })),
    };
  }
}
