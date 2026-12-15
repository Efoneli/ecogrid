import { BadRequestException } from '@nestjs/common';

export const REPORTING_PERIODS: Record<string, number> = {
  '24h': 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

export function parsePeriod(period: string): number {
  if (!Object.hasOwn(REPORTING_PERIODS, period)) {
    throw new BadRequestException(
      'Period must be 24h, 7d, 30d or 90d',
    );
  }

  return REPORTING_PERIODS[period];
}

export function roundNumber(
  value: unknown,
  decimals = 2,
): number {
  return Number(
    Number(value ?? 0).toFixed(decimals),
  );
}