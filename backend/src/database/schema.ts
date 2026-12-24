import {
  pgTable,
  pgEnum,
  varchar,
  text,
  integer,
  boolean,
  doublePrecision,
  timestamp,
  bigserial,
  bigint,
  index,
  uniqueIndex,
  jsonb,
} from 'drizzle-orm/pg-core';

export const buildingTypeEnum = pgEnum('building_type', [
  'household',
  'school',
  'business',
]);

export const communities = pgTable('communities', {
  id: varchar('id', { length: 50 }).primaryKey(),

  name: varchar('name', { length: 150 }).notNull(),

  location: varchar('location', { length: 150 }).notNull(),

  description: text('description'),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
});

export const buildings = pgTable('buildings', {
  id: varchar('id', { length: 50 }).primaryKey(),

  communityId: varchar('community_id', { length: 50 })
    .references(() => communities.id)
    .notNull(),

  name: varchar('name', { length: 150 }).notNull(),

  buildingType: buildingTypeEnum('building_type').notNull(),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
});

export const devices = pgTable('devices', {
  id: varchar('id', { length: 50 }).primaryKey(),

  buildingId: varchar('building_id', { length: 50 })
    .references(() => buildings.id)
    .notNull(),

  baseLoadKw: doublePrecision('base_load_kw').notNull(),

  peakLoadKw: doublePrecision('peak_load_kw').notNull(),

  hasSolar: boolean('has_solar').default(false).notNull(),

  solarCapacityKw: doublePrecision('solar_capacity_kw')
    .default(0).notNull(),

  hasGenerator: boolean('has_generator')
    .default(false).notNull(),

  loadMultiplier: doublePrecision('load_multiplier')
    .default(1).notNull(),

  lastSeenAt: timestamp('last_seen_at', {
    withTimezone: true,
  }),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
});

export const energyReadings = pgTable(
  'energy_readings',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),

    deviceId: varchar('device_id', { length: 50 })
      .references(() => devices.id)
      .notNull(),

    timestamp: timestamp('timestamp', {
      withTimezone: true,
    }).notNull(),

    voltageV: doublePrecision('voltage_v').notNull(),

    currentA: doublePrecision('current_a').notNull(),

    powerFactor: doublePrecision('power_factor').notNull(),

    activePowerKw: doublePrecision('active_power_kw').notNull(),

    demandKw: doublePrecision('demand_kw').notNull(),

    demandKwh: doublePrecision('demand_kwh').notNull(),

    consumptionKwh: doublePrecision('consumption_kwh').notNull(),

    solarGenerationKwh: doublePrecision(
      'solar_generation_kwh',
    ).notNull(),

    solarUsedKwh: doublePrecision('solar_used_kwh').notNull(),

    gridEnergyKwh: doublePrecision('grid_energy_kwh').notNull(),

    generatorEnergyKwh: doublePrecision(
      'generator_energy_kwh',
    ).notNull(),

    unmetDemandKwh: doublePrecision('unmet_demand_kwh').notNull(),

    temperatureC: doublePrecision('temperature_c').notNull(),

    gridAvailable: boolean('grid_available').notNull(),

    isAnomaly: boolean('is_anomaly').default(false).notNull(),

    dataSource: varchar('data_source', { length: 30 })
      .default('historical_simulation').notNull(),

    receivedAt: timestamp('received_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('unique_device_timestamp').on(
      table.deviceId,
      table.timestamp,
    ),

    index('readings_timestamp_idx').on(table.timestamp),

    index('readings_device_idx').on(table.deviceId),
  ],
);

export const energyForecasts = pgTable('energy_forecasts', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  forecastTimestamp: timestamp('forecast_timestamp', {
    withTimezone: true,
  }).notNull(),

  modelName: varchar('model_name', { length: 100 }).notNull(),

  predictedDemandKwh: doublePrecision(
    'predicted_demand_kwh',
  ).notNull(),

  actualDemandKwh: doublePrecision('actual_demand_kwh'),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
});

export const anomalies = pgTable('anomalies', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  readingId: bigint('reading_id', { mode: 'number' })
    .references(() => energyReadings.id)
    .notNull(),

  anomalyType: varchar('anomaly_type', { length: 100 }).notNull(),

  severity: varchar('severity', { length: 20 }).notNull(),

  description: text('description'),

  anomalyScore: doublePrecision('anomaly_score'),

  detectionMethod: varchar('detection_method', {
    length: 100,
  }).notNull(),

  detectedAt: timestamp('detected_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
});

export const modelExperiments = pgTable('model_experiments', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),

  modelName: varchar('model_name', { length: 100 }).notNull(),

  mae: doublePrecision('mae').notNull(),

  rmse: doublePrecision('rmse').notNull(),

  r2: doublePrecision('r2'),

  trainingTimeSeconds: doublePrecision('training_time_seconds'),

  inferenceTimeSeconds: doublePrecision('inference_time_seconds'),

  trainingSamples: integer('training_samples'),

  testingSamples: integer('testing_samples'),

  parameters: jsonb('parameters'),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
});

export const emissionFactors = pgTable('emission_factors', {
  id: varchar('id', { length: 50 }).primaryKey(),

  source: varchar('source', { length: 50 }).notNull(),

  kgCo2ePerKwh: doublePrecision('kg_co2e_per_kwh').notNull(),

  reference: text('reference'),

  description: text('description'),
});

export type EnergyReading = typeof energyReadings.$inferSelect;

export type NewEnergyReading = typeof energyReadings.$inferInsert;

export type Device = typeof devices.$inferSelect;

export type Building = typeof buildings.$inferSelect;


export const anomalyModelExperiments = pgTable(
  "anomaly_model_experiments",
  {
    id: bigserial("id", {
      mode: "number",
    }).primaryKey(),

    modelName: varchar("model_name", {
      length: 100,
    }).notNull(),

    experimentType: varchar("experiment_type", {
      length: 50,
    }).notNull(),

    selected: boolean("selected")
      .default(false)
      .notNull(),

    precision: doublePrecision("precision")
      .notNull(),

    recall: doublePrecision("recall")
      .notNull(),

    f1Score: doublePrecision("f1_score")
      .notNull(),

    rocAuc: doublePrecision("roc_auc"),

    averagePrecision: doublePrecision(
      "average_precision",
    ),

    falsePositiveRate: doublePrecision(
      "false_positive_rate",
    ).notNull(),

    validationF1: doublePrecision(
      "validation_f1",
    ).notNull(),

    truePositive: integer("true_positive")
      .notNull(),

    trueNegative: integer("true_negative")
      .notNull(),

    falsePositive: integer("false_positive")
      .notNull(),

    falseNegative: integer("false_negative")
      .notNull(),

    threshold: doublePrecision("threshold")
      .notNull(),

    trainingTimeSeconds: doublePrecision(
      "training_time_seconds",
    ),

    parameters: jsonb("parameters"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
);