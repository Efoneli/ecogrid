import { Global, Module } from '@nestjs/common';

import { DatabaseService } from './database.provider.js';

@Global()
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}