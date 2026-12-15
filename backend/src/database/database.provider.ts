import 'dotenv/config';

import {
  Injectable,
  OnModuleDestroy,
} from '@nestjs/common';

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import * as schema from './schema.js';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  readonly db;

  constructor() {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error('DATABASE_URL is required');
    }

    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    this.db = drizzle(this.pool, { schema });
  }

  async healthCheck() {
    const result = await this.pool.query(
      'SELECT NOW() AS server_time',
    );

    return {
      connected: true,
      serverTime: result.rows[0].server_time,
    };
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}