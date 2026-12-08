#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/973c20d2a6894cae576401cd5c128f992e866131c18d3ae258c345cc9e712908/contract';
import endContract from '../../snapshots/973c20d2a6894cae576401cd5c128f992e866131c18d3ae258c345cc9e712908/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'business',
        columns: [
          col('address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('business_id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('facebook_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('instagram_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('opening_hours', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('whatsapp', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['business_id'])],
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'business' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'business',
        policy: {
          naming: { kind: 'wire', prefix: 'business_public_read', hash: '16dd15e0' },
          tableName: 'business',
          namespaceId: 'public',
          operation: 'select',
          roles: ['anon'],
          using: 'true',
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
