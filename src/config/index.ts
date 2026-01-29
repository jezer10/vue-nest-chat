import { registerAs } from '@nestjs/config';
import { DatabaseConfig } from './database.config';

export const configurations = [registerAs('database', DatabaseConfig)];
