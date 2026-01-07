import { Migration } from '@mikro-orm/migrations';

export class Migration20260106190655 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "request_history" ("id" uuid not null, "url" text not null, "method" varchar(10) not null, "headers" jsonb null, "body" jsonb null, "response" jsonb null, "status_code" int null, "response_time" real null, "timestamp" timestamptz not null, "error_message" text null, constraint "request_history_pkey" primary key ("id"));`);
  }

}
