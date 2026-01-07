import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { v4 as uuidv4 } from 'uuid';

@Entity()
export class RequestHistory {
    @PrimaryKey({ type: 'uuid' })
    id: string = uuidv4();

    @Property({ type: 'text' })
    url!: string;

    @Property({ type: 'varchar', length: 10 })
    method!: string;

    @Property({ type: 'json', nullable: true })
    headers?: Record<string, string>;

    @Property({ type: 'json', nullable: true })
    body?: unknown;

    @Property({ type: 'json', nullable: true })
    response?: unknown;

    @Property({ type: 'int', nullable: true })
    statusCode?: number;

    @Property({ type: 'float', nullable: true })
    responseTime?: number;

    @Property({ type: 'datetime' })
    timestamp: Date = new Date();

    @Property({ type: 'text', nullable: true })
    errorMessage?: string;
}
