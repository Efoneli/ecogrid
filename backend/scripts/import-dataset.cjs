require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');
const { parse } = require('csv-parse');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  connectionTimeoutMillis: 15000,
});

const DATASET_DIR = path.resolve(
  __dirname,
  '../../datasets/generated'
);

const COMMUNITY_ID = 'ECO-ABUJA-001';
const BATCH_SIZE = 1000;

function readCsv(filename) {
  return fs
    .createReadStream(
      path.join(DATASET_DIR, filename)
    )
    .pipe(
      parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true,
      })
    );
}

function toBoolean(value) {
  const normalized = String(value).toLowerCase();

  if (normalized === 'true') return true;
  if (normalized === 'false') return false;

  throw new Error(`Invalid boolean: ${value}`);
}

function toNumber(value) {
  const number = Number(value);

  if (
    value === '' ||
    value == null ||
    !Number.isFinite(number)
  ) {
    throw new Error(`Invalid numeric value: ${value}`);
  }

  return number;
}

async function seedCommunity(client) {
  await client.query(
    `
    INSERT INTO communities (
      id,
      name,
      location,
      description
    )
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (id) DO NOTHING
    `,
    [
      COMMUNITY_ID,
      'EcoGrid Abuja Demo Community',
      'Abuja, Nigeria',
      'Synthetic community for energy research',
    ]
  );

  console.log('Community registered');
}

async function seedDevices(client) {
  let count = 0;

  for await (const row of readCsv('devices.csv')) {
    await client.query(
      `
      INSERT INTO buildings (
        id,
        community_id,
        name,
        building_type
      )
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (id) DO NOTHING
      `,
      [
        row.building_id,
        COMMUNITY_ID,
        row.building_name,
        row.building_type,
      ]
    );

    await client.query(
      `
      INSERT INTO devices (
        id,
        building_id,
        base_load_kw,
        peak_load_kw,
        has_solar,
        solar_capacity_kw,
        has_generator,
        load_multiplier
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      ON CONFLICT (id) DO NOTHING
      `,
      [
        row.device_id,
        row.building_id,
        toNumber(row.base_load_kw),
        toNumber(row.peak_load_kw),
        toBoolean(row.has_solar),
        toNumber(row.solar_capacity_kw),
        toBoolean(row.has_generator),
        toNumber(row.load_multiplier),
      ]
    );

    count++;
  }

  console.log(`${count} device records processed`);
}

function mapReading(row) {
  const timestamp = new Date(row.timestamp);

  if (Number.isNaN(timestamp.getTime())) {
    throw new Error('Invalid reading timestamp');
  }

  return [
    row.device_id,
    timestamp,
    toNumber(row.voltage_v),
    toNumber(row.current_a),
    toNumber(row.power_factor),
    toNumber(row.active_power_kw),
    toNumber(row.demand_kw),
    toNumber(row.demand_kwh),
    toNumber(row.consumption_kwh),
    toNumber(row.solar_generation_kwh),
    toNumber(row.solar_used_kwh),
    toNumber(row.grid_energy_kwh),
    toNumber(row.generator_energy_kwh),
    toNumber(row.unmet_demand_kwh),
    toNumber(row.temperature_c),
    toBoolean(row.grid_available),
    toBoolean(row.is_anomaly),
    'historical_simulation',
  ];
}

async function insertBatch(client, batch) {
  if (!batch.length) return 0;

  const columns = [
    'device_id',
    'timestamp',
    'voltage_v',
    'current_a',
    'power_factor',
    'active_power_kw',
    'demand_kw',
    'demand_kwh',
    'consumption_kwh',
    'solar_generation_kwh',
    'solar_used_kwh',
    'grid_energy_kwh',
    'generator_energy_kwh',
    'unmet_demand_kwh',
    'temperature_c',
    'grid_available',
    'is_anomaly',
    'data_source',
  ];

  const values = [];

  const placeholders = batch.map((row, index) => {
    const offset = index * columns.length;

    values.push(...row);

    return `(${columns
      .map((_, i) => `$${offset + i + 1}`)
      .join(',')})`;
  });

  const query = `
    INSERT INTO energy_readings (
      ${columns.join(',')}
    )
    VALUES ${placeholders.join(',')}
    ON CONFLICT (device_id, timestamp)
    DO NOTHING
  `;

  const result = await client.query(query, values);

  return result.rowCount;
}

async function importReadings(client) {
  let batch = [];
  let processed = 0;
  let inserted = 0;

  for await (
    const row of readCsv('energy_readings.csv')
  ) {
    batch.push(mapReading(row));
    processed++;

    if (batch.length >= BATCH_SIZE) {
      inserted += await insertBatch(client, batch);
      batch = [];

      if (processed % 10000 === 0) {
        console.log(
          `Processed: ${processed.toLocaleString()} | ` +
          `Inserted: ${inserted.toLocaleString()}`
        );
      }
    }
  }

  if (batch.length) {
    inserted += await insertBatch(client, batch);
  }

  console.log('\nImport completed');
  console.log(`Processed: ${processed}`);
  console.log(`Inserted: ${inserted}`);
  console.log(`Skipped duplicates: ${processed - inserted}`);
}

async function main() {
  let client;
  const startedAt = Date.now();

  try {
    client = await pool.connect();

    console.log('Connected to EcoGrid database');

    await client.query('BEGIN');

    await seedCommunity(client);
    await seedDevices(client);

    await client.query('COMMIT');

    await importReadings(client);

    const result = await client.query(`
      SELECT
        COUNT(*)::int AS total_readings,
        COUNT(DISTINCT device_id)::int AS total_devices,
        MIN(timestamp) AS first_reading,
        MAX(timestamp) AS last_reading
      FROM energy_readings
      WHERE data_source = 'historical_simulation'
    `);

    console.table(result.rows);

    console.log(
      `Execution time: ${
        (Date.now() - startedAt) / 1000
      } seconds`
    );
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }

    console.error('Import failed:', error.message);

    process.exitCode = 1;
  } finally {
    if (client) client.release();

    await pool.end();
  }
}

main();