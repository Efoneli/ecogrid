import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { sql } from 'drizzle-orm';

import { DatabaseService } from '../database/database.provider.js';

import type { TelemetryDto } from './dto/telemetry.dto.js';

import { roundNumber } from '../common/utils/period.util.js';

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(
    TelemetryService.name,
  );

  constructor(
    private readonly database: DatabaseService,
  ) {}

  async ingest(data: TelemetryDto) {
    const device = await this.database.db.execute(sql`
      SELECT d.id, d.building_id, b.building_type
      FROM devices d
      JOIN buildings b ON b.id = d.building_id
      WHERE d.id = ${data.device_id}
      LIMIT 1
    `);

    if (!device.rows.length) {
      throw new NotFoundException(
        `Unknown device: ${data.device_id}`,
      );
    }

    const registered = device.rows[0];

    if (
      registered.building_id !== data.building_id ||
      registered.building_type !== data.building_type
    ) {
      throw new Error(
        'Telemetry does not match registered device',
      );
    }

    return this.database.db.transaction(async (tx) => {
      const result = await tx.execute(sql`
        INSERT INTO energy_readings (
          device_id,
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
        )
        VALUES (
          ${data.device_id},
          ${data.timestamp}::timestamptz,
          ${data.voltage_v},
          ${data.current_a},
          ${data.power_factor},
          ${data.active_power_kw},
          ${data.demand_kw},
          ${data.demand_kwh},
          ${data.consumption_kwh},
          ${data.solar_generation_kwh},
          ${data.solar_used_kwh},
          ${data.grid_energy_kwh},
          ${data.generator_energy_kwh},
          ${data.unmet_demand_kwh},
          ${data.temperature_c},
          ${data.grid_available},
          ${data.is_anomaly},
          'live_simulation'
        )

        ON CONFLICT (device_id, timestamp)
        DO NOTHING

        RETURNING id
      `);

      await tx.execute(sql`
        UPDATE devices
        SET last_seen_at = NOW()
        WHERE id = ${data.device_id}
      `);

      return {
        deviceId: data.device_id,
        inserted: result.rows.length > 0,
      };
    });
  }

  async getLatest() {
    const result = await this.database.db.execute(sql`
      SELECT DISTINCT ON (e.device_id)
        e.device_id,
        b.name AS building_name,
        b.building_type,
        e.timestamp,
        e.received_at,
        e.voltage_v,
        e.current_a,
        e.active_power_kw,
        e.demand_kw,
        e.consumption_kwh,
        e.solar_used_kwh,
        e.grid_available,
        e.is_anomaly,
        d.last_seen_at

      FROM energy_readings e
      JOIN devices d ON e.device_id = d.id
      JOIN buildings b ON d.building_id = b.id

      WHERE e.data_source = 'live_simulation'

      ORDER BY
        e.device_id,
        e.received_at DESC,
        e.id DESC
    `);

    return {
      dataSource: 'live_simulation',
      count: result.rows.length,

      data: result.rows.map((row) => ({
        deviceId: row.device_id,
        buildingName: row.building_name,
        buildingType: row.building_type,
        timestamp: row.timestamp,
        receivedAt: row.received_at,
        lastSeenAt: row.last_seen_at,

        voltageV: roundNumber(row.voltage_v),
        currentA: roundNumber(row.current_a),

        activePowerKw: roundNumber(
          row.active_power_kw,
        ),

        demandKw: roundNumber(row.demand_kw),

        consumptionKwh: roundNumber(
          row.consumption_kwh,
          4,
        ),

        solarUsedKwh: roundNumber(
          row.solar_used_kwh,
          4,
        ),

        gridAvailable: row.grid_available,
        isAnomaly: row.is_anomaly,
      })),
    };
  }

  async getStats() {
    const result = await this.database.db.execute(sql`
      SELECT
        COUNT(*)::int AS total_readings,

        COUNT(DISTINCT device_id)::int
          AS reporting_devices,

        MAX(received_at) AS last_received_at,

        MIN(timestamp) AS simulation_start,

        MAX(timestamp) AS simulation_end

      FROM energy_readings
      WHERE data_source = 'live_simulation'
    `);

    const devices = await this.database.db.execute(sql`
      SELECT
        COUNT(*)::int AS total_devices,

        COUNT(*) FILTER (
          WHERE last_seen_at >=
            NOW() - INTERVAL '30 seconds'
        )::int AS online_devices,

        COUNT(*) FILTER (
          WHERE last_seen_at <
            NOW() - INTERVAL '30 seconds'
        )::int AS offline_devices,

        COUNT(*) FILTER (
          WHERE last_seen_at IS NULL
        )::int AS inactive_devices

      FROM devices
    `);

    const row = result.rows[0];
    const deviceRow = devices.rows[0];

    return {
      dataSource: 'live_simulation',

      totalReadings: Number(row.total_readings),

      reportingDevices: Number(
        row.reporting_devices,
      ),

      lastReceivedAt: row.last_received_at,

      simulationStart: row.simulation_start,

      simulationEnd: row.simulation_end,

      devices: {
        total: Number(deviceRow.total_devices),

        online: Number(deviceRow.online_devices),

        offline: Number(deviceRow.offline_devices),

        inactive: Number(deviceRow.inactive_devices),
      },
    };
  }
}
