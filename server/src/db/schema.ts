import { serial, text, pgTable, timestamp, numeric, pgEnum } from 'drizzle-orm/pg-core';

// Define operation enum
export const operationEnum = pgEnum('operation', ['add', 'subtract', 'multiply', 'divide']);

export const calculationsTable = pgTable('calculations', {
  id: serial('id').primaryKey(),
  operation: operationEnum('operation').notNull(),
  operand1: numeric('operand1', { precision: 10, scale: 4 }).notNull(),
  operand2: numeric('operand2', { precision: 10, scale: 4 }).notNull(),
  result: numeric('result', { precision: 10, scale: 4 }).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// TypeScript type for the table schema
export type Calculation = typeof calculationsTable.$inferSelect; // For SELECT operations
export type NewCalculation = typeof calculationsTable.$inferInsert; // For INSERT operations

// Important: Export all tables for proper query building
export const tables = { calculations: calculationsTable };