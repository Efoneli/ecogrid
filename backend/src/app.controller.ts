// import { Controller, Get } from '@nestjs/common';
// import { AppService } from './app.service.js';

// @Controller()
// export class AppController {
//   constructor(private readonly appService: AppService) {}

//   @Get()
//   getHello(): string {
//     return this.appService.getHello();
//   }
// }




import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';

import { DatabaseService } from './database/database.provider.js';

@Controller()
export class AppController {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  @Get()
  getWelcome() {
    return {
      name: 'EcoGrid API',
      version: '1.0.0',
      description: 'Community Energy Intelligence',
      environment: 'research-prototype',
    };
  }

  @Get('health')
 @Get('health')
async getHealth() {
  try {
    const database = await this.database.healthCheck();

    return {
      status: 'healthy',
      service: 'EcoGrid API',
      database,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Database connection failed:', error);

    throw new ServiceUnavailableException({
      status: 'unhealthy',
      database: {
        connected: false,
      },
    });
  }
}
}