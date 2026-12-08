#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/973c20d2a6894cae576401cd5c128f992e866131c18d3ae258c345cc9e712908/contract';
import startContract from '../../snapshots/973c20d2a6894cae576401cd5c128f992e866131c18d3ae258c345cc9e712908/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/adb3e242070e58749110c275ba48fbd60442cd754402f8b22a649a7d3174cf50/contract';
import endContract from '../../snapshots/adb3e242070e58749110c275ba48fbd60442cd754402f8b22a649a7d3174cf50/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'categories',
        columns: [
          col('category_id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('active'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
        ],
        constraints: [
          primaryKey(['category_id']),
          checkExpression(
            'categories_status_check_11063666',
            "\"status\" IN ('active', 'inactive')",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventories',
        columns: [
          col('available_quantity', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('product_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
        ],
        constraints: [primaryKey(['product_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'products',
        columns: [
          col('category_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('featured', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('image_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('price', 'numeric', { notNull: true, codecRef: { codecId: 'pg/numeric@1' } }),
          col('product_id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('active'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
        ],
        constraints: [
          primaryKey(['product_id']),
          checkExpression('products_status_check_11063666', "\"status\" IN ('active', 'inactive')"),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'products',
        constraint: 'products_code_key',
        columns: ['code'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'products',
        index: 'products_category_id_idx_da7213d4',
        columns: ['category_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'products',
        index: 'products_name_idx_ce87e6ba',
        columns: ['name'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventories',
        foreignKey: {
          name: 'inventories_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['product_id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'products',
        foreignKey: {
          name: 'products_category_id_fkey',
          columns: ['category_id'],
          references: { schema: 'public', table: 'categories', columns: ['category_id'] },
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'categories' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'inventories' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'products' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'inventories',
        policy: {
          naming: { kind: 'wire', prefix: 'inventories_public_read', hash: '008424bb' },
          tableName: 'inventories',
          namespaceId: 'public',
          operation: 'select',
          roles: ['anon'],
          using:
            "EXISTS (SELECT 1 FROM public.products p WHERE p.product_id = inventories.product_id AND p.status = 'active')",
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'products',
        policy: {
          naming: { kind: 'wire', prefix: 'products_public_read', hash: '5a416c54' },
          tableName: 'products',
          namespaceId: 'public',
          operation: 'select',
          roles: ['anon'],
          using: "status = 'active'",
          permissive: true,
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
