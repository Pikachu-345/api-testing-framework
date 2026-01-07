import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { Options, PostgreSqlDriver, defineConfig } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';
import { RequestHistory } from './src/entities/RequestHistory.entity';

const config: Options = defineConfig({
    driver: PostgreSqlDriver,
    clientUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/api_client',
    entities: [RequestHistory],
    debug: process.env.NODE_ENV === 'development',
    extensions: [Migrator],
    migrations: {
        path: './src/migrations',
        pathTs: './src/migrations',
        glob: '!(*.d).{js,ts}',
    },
    // Connection pooling for Next.js
    pool: {
        min: 2,
        max: 10,
    },
    // SSL configuration for cloud databases like Neon
    driverOptions: {
        connection: {
            ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : undefined,
        },
    },
});

export default config;
