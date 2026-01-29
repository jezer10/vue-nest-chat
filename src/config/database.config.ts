import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function DatabaseConfig(): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT ?? '', 10) || 5432,
    username: process.env.DATABASE_USERNAME || 'app_user',
    password: process.env.DATABASE_PASSWORD || 'app_password',
    database: process.env.DATABASE_NAME || 'app_db',
    synchronize: process.env.DATABASE_SYNCHRONIZE === 'true' || false,
    logging: process.env.DATABASE_LOGGING === 'true' || false,
    autoLoadEntities: process.env.DATABASE_AUTOLOAD_ENTITIES === 'true' || true,
    // options: {
    //   encrypt: false,
    //   enableArithAbort: true,
    // },
    // requestTimeout: 60000,
    // connectionTimeout: 30000,
  };
}
