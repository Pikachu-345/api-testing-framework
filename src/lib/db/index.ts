import { MikroORM } from '@mikro-orm/core';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import config from '../../../mikro-orm.config';

// Declare global type for the ORM instance
declare global {
    // eslint-disable-next-line no-var
    var __mikroOrm: MikroORM | undefined;
}

/**
 * Get or create MikroORM instance using singleton pattern
 * This is crucial for Next.js to avoid creating multiple connections
 */
export async function getOrm(): Promise<MikroORM> {
    if (!global.__mikroOrm) {
        global.__mikroOrm = await MikroORM.init<PostgreSqlDriver>(config);
    }
    return global.__mikroOrm;
}

/**
 * Get a fresh entity manager for the current request
 * This creates a forked EM to ensure isolation between requests
 */
export async function getEntityManager() {
    const orm = await getOrm();
    return orm.em.fork();
}

/**
 * Close the ORM connection (useful for cleanup)
 */
export async function closeOrm(): Promise<void> {
    if (global.__mikroOrm) {
        await global.__mikroOrm.close();
        global.__mikroOrm = undefined;
    }
}
