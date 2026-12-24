import {
  BadRequestException,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Query,
} from '@nestjs/common';

import { sql } from 'drizzle-orm';

import { DatabaseService } from '../database/database.provider.js';

@Injectable()
class SustainabilityService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  async getScenario(
    period: string,
    solarMultiplier: number,
    gridFactor: number,
    generatorFactor: number,
  ) {
    const periods: Record<string, number> = {
      '24h': 1,
      '7d': 7,
      '30d': 30,
      '90d': 90,
    };

    const days = periods[period];

    if (typeof days !== 'number') {
      throw new BadRequestException('Invalid analysis period');
    }

    if (
      !Number.isFinite(solarMultiplier) ||
      solarMultiplier < 1 ||
      solarMultiplier > 3
    ) {
      throw new BadRequestException(
        'Solar multiplier must be between 1 and 3',
      );
    }

    for (const factor of [gridFactor, generatorFactor]) {
      if (
        !Number.isFinite(factor) ||
        factor < 0 ||
        factor > 2
      ) {
        throw new BadRequestException(
          'Invalid emission factor',
        );
      }
    }

    const result = await this.database.db.execute(sql`
      WITH latest AS (
        SELECT MAX(timestamp) AS end_time
        FROM energy_readings
        WHERE data_source = 'historical_simulation'
      ),

      readings AS (
        SELECT e.*
        FROM energy_readings e
        CROSS JOIN latest l
        WHERE e.data_source = 'historical_simulation'
        AND e.timestamp >
          l.end_time - (${days}::int * INTERVAL '1 day')
        AND e.timestamp <= l.end_time
      ),

      additional_solar AS (
        SELECT *,
          LEAST(
            GREATEST(
              0,
              solar_generation_kwh *
                (${solarMultiplier}::double precision - 1)
            ),
            GREATEST(
              0,
              unmet_demand_kwh +
              generator_energy_kwh +
              grid_energy_kwh
            )
          ) AS extra_solar
        FROM readings
      ),

      unmet_allocation AS (
        SELECT *,
          LEAST(
            extra_solar,
            unmet_demand_kwh
          ) AS recovered_unmet
        FROM additional_solar
      ),

      generator_allocation AS (
        SELECT *,
          LEAST(
            GREATEST(
              0,
              extra_solar - recovered_unmet
            ),
            generator_energy_kwh
          ) AS avoided_generator
        FROM unmet_allocation
      ),

      grid_allocation AS (
        SELECT *,
          LEAST(
            GREATEST(
              0,
              extra_solar -
              recovered_unmet -
              avoided_generator
            ),
            grid_energy_kwh
          ) AS avoided_grid
        FROM generator_allocation
      )

      SELECT
        COUNT(*) AS total_readings,
        SUM(demand_kwh) AS demand,

        SUM(consumption_kwh) AS baseline_consumption,
        SUM(solar_generation_kwh) AS baseline_generation,
        SUM(solar_used_kwh) AS baseline_solar,
        SUM(grid_energy_kwh) AS baseline_grid,
        SUM(generator_energy_kwh) AS baseline_generator,
        SUM(unmet_demand_kwh) AS baseline_unmet,

        SUM(
          consumption_kwh + recovered_unmet
        ) AS scenario_consumption,

        SUM(
          solar_generation_kwh *
          ${solarMultiplier}::double precision
        ) AS scenario_generation,

        SUM(
          solar_used_kwh +
          recovered_unmet +
          avoided_generator +
          avoided_grid
        ) AS scenario_solar,

        SUM(
          grid_energy_kwh - avoided_grid
        ) AS scenario_grid,

        SUM(
          generator_energy_kwh - avoided_generator
        ) AS scenario_generator,

        SUM(
          unmet_demand_kwh - recovered_unmet
        ) AS scenario_unmet

      FROM grid_allocation
    `);

    const row = result.rows[0];

    if (!row || Number(row.total_readings) === 0) {
      throw new NotFoundException(
        'No historical simulation data found',
      );
    }

    const demand = Number(row.demand);

    const percentage = (
      value: number,
      total: number,
    ) => total > 0 ? (value / total) * 100 : 0;

    const calculate = (
      prefix: 'baseline' | 'scenario',
    ) => {
      const consumption = Number(
        row[`${prefix}_consumption`],
      );

      const generation = Number(
        row[`${prefix}_generation`],
      );

      const solar = Number(
        row[`${prefix}_solar`],
      );

      const grid = Number(
        row[`${prefix}_grid`],
      );

      const generator = Number(
        row[`${prefix}_generator`],
      );

      const unmet = Number(
        row[`${prefix}_unmet`],
      );

      return {
        demandKwh: demand,
        consumptionKwh: consumption,
        solarGenerationKwh: generation,
        solarUsedKwh: solar,

        unusedSolarKwh: Math.max(
          0,
          generation - solar,
        ),

        gridEnergyKwh: grid,
        generatorEnergyKwh: generator,
        unmetDemandKwh: unmet,

        renewableShare: percentage(
          solar,
          consumption,
        ),

        energyReliability: percentage(
          consumption,
          demand,
        ),

        solarUtilization: percentage(
          solar,
          generation,
        ),

        estimatedEmissionsKg:
          grid * gridFactor +
          generator * generatorFactor,
      };
    };

    const baseline = calculate('baseline');
    const scenario = calculate('scenario');

    const avoidedEmissions =
      baseline.estimatedEmissionsKg -
      scenario.estimatedEmissionsKg;

    return {
      period,
      dataSource: 'historical_simulation',
      syntheticData: true,

      totalReadings: Number(row.total_readings),

      assumptions: {
        solarMultiplier,
        gridEmissionFactor: gridFactor,
        generatorEmissionFactor: generatorFactor,
        solarOperationalEmissionFactor: 0,
        emissionFactorsAreIllustrative: true,
        batteryStorage: false,
      },

      baseline,
      scenario,

      impact: {
        avoidedEmissionsKg: avoidedEmissions,

        emissionsReductionPct:
          baseline.estimatedEmissionsKg > 0
            ? percentage(
                avoidedEmissions,
                baseline.estimatedEmissionsKg,
              )
            : null,

        generatorEnergyAvoidedKwh:
          baseline.generatorEnergyKwh -
          scenario.generatorEnergyKwh,

        gridEnergyAvoidedKwh:
          baseline.gridEnergyKwh -
          scenario.gridEnergyKwh,

        unmetDemandReductionKwh:
          baseline.unmetDemandKwh -
          scenario.unmetDemandKwh,

        reliabilityImprovementPoints:
          scenario.energyReliability -
          baseline.energyReliability,

        renewableShareImprovementPoints:
          scenario.renewableShare -
          baseline.renewableShare,
      },

      limitations: [
        'Synthetic smart meter measurements',
        'Illustrative emission factors',
        'Expansion of existing solar capacity only',
        'No battery storage modelling',
        'Installation costs excluded',
        'Operational emissions only',
        'Scenario assumes additional solar serves unmet demand before replacing generator and grid energy',
      ],
    };
  }
}

@Controller('sustainability')
class SustainabilityController {
  constructor(
    private readonly sustainability: SustainabilityService,
  ) {}

  @Get('scenario')
  getScenario(
    @Query('period') period = '90d',
    @Query('solarMultiplier') solarMultiplier = '2',
    @Query('gridFactor') gridFactor = '0.45',
    @Query('generatorFactor') generatorFactor = '0.8',
  ) {
    return this.sustainability.getScenario(
      period,
      Number(solarMultiplier),
      Number(gridFactor),
      Number(generatorFactor),
    );
  }
}

@Module({
  controllers: [SustainabilityController],
  providers: [SustainabilityService],
})
export class SustainabilityModule {}