import { z } from 'zod';

export const telemetrySchema = z.object({
  timestamp: z.string().datetime({
    offset: true,
  }),

  device_id: z.string().min(1),

  building_id: z.string().min(1),

  building_type: z.enum([
    'household',
    'school',
    'business',
  ]),

  voltage_v: z.number().finite().nonnegative(),

  current_a: z.number().finite().nonnegative(),

  power_factor: z.number().min(0).max(1),

  active_power_kw: z.number().finite().nonnegative(),

  demand_kw: z.number().finite().nonnegative(),

  demand_kwh: z.number().finite().nonnegative(),

  consumption_kwh: z.number().finite().nonnegative(),

  solar_generation_kwh: z.number().finite().nonnegative(),

  solar_used_kwh: z.number().finite().nonnegative(),

  grid_energy_kwh: z.number().finite().nonnegative(),

  generator_energy_kwh: z.number().finite().nonnegative(),

  unmet_demand_kwh: z.number().finite().nonnegative(),

  temperature_c: z.number().finite(),

  grid_available: z.boolean(),

  is_anomaly: z.boolean(),
});

export type TelemetryDto = z.infer<
  typeof telemetrySchema
>;
