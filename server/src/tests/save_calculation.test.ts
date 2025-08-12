import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { calculationsTable } from '../db/schema';
import { type PerformCalculationInput } from '../schema';
import { saveCalculation } from '../handlers/save_calculation';
import { eq } from 'drizzle-orm';

describe('saveCalculation', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should save addition calculation', async () => {
    const input: PerformCalculationInput = {
      operation: 'add',
      operand1: 10.5,
      operand2: 5.25
    };
    const result = 15.75;

    const savedCalculation = await saveCalculation(input, result);

    // Basic field validation
    expect(savedCalculation.operation).toEqual('add');
    expect(savedCalculation.operand1).toEqual(10.5);
    expect(savedCalculation.operand2).toEqual(5.25);
    expect(savedCalculation.result).toEqual(15.75);
    expect(savedCalculation.id).toBeDefined();
    expect(savedCalculation.created_at).toBeInstanceOf(Date);
    
    // Verify numeric types are preserved
    expect(typeof savedCalculation.operand1).toBe('number');
    expect(typeof savedCalculation.operand2).toBe('number');
    expect(typeof savedCalculation.result).toBe('number');
  });

  it('should save subtraction calculation', async () => {
    const input: PerformCalculationInput = {
      operation: 'subtract',
      operand1: 20.0,
      operand2: 7.5
    };
    const result = 12.5;

    const savedCalculation = await saveCalculation(input, result);

    expect(savedCalculation.operation).toEqual('subtract');
    expect(savedCalculation.operand1).toEqual(20.0);
    expect(savedCalculation.operand2).toEqual(7.5);
    expect(savedCalculation.result).toEqual(12.5);
  });

  it('should save multiplication calculation', async () => {
    const input: PerformCalculationInput = {
      operation: 'multiply',
      operand1: 4.5,
      operand2: 2.0
    };
    const result = 9.0;

    const savedCalculation = await saveCalculation(input, result);

    expect(savedCalculation.operation).toEqual('multiply');
    expect(savedCalculation.operand1).toEqual(4.5);
    expect(savedCalculation.operand2).toEqual(2.0);
    expect(savedCalculation.result).toEqual(9.0);
  });

  it('should save division calculation', async () => {
    const input: PerformCalculationInput = {
      operation: 'divide',
      operand1: 15.0,
      operand2: 3.0
    };
    const result = 5.0;

    const savedCalculation = await saveCalculation(input, result);

    expect(savedCalculation.operation).toEqual('divide');
    expect(savedCalculation.operand1).toEqual(15.0);
    expect(savedCalculation.operand2).toEqual(3.0);
    expect(savedCalculation.result).toEqual(5.0);
  });

  it('should persist calculation to database', async () => {
    const input: PerformCalculationInput = {
      operation: 'add',
      operand1: 100.25,
      operand2: 50.75
    };
    const result = 151.0;

    const savedCalculation = await saveCalculation(input, result);

    // Query database to verify persistence
    const calculations = await db.select()
      .from(calculationsTable)
      .where(eq(calculationsTable.id, savedCalculation.id))
      .execute();

    expect(calculations).toHaveLength(1);
    expect(calculations[0].operation).toEqual('add');
    expect(parseFloat(calculations[0].operand1)).toEqual(100.25);
    expect(parseFloat(calculations[0].operand2)).toEqual(50.75);
    expect(parseFloat(calculations[0].result)).toEqual(151.0);
    expect(calculations[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle decimal precision correctly', async () => {
    const input: PerformCalculationInput = {
      operation: 'divide',
      operand1: 1.0,
      operand2: 3.0
    };
    const result = 0.3333; // Rounded result

    const savedCalculation = await saveCalculation(input, result);

    expect(savedCalculation.result).toEqual(0.3333);
    
    // Verify database stores the precision correctly
    const calculations = await db.select()
      .from(calculationsTable)
      .where(eq(calculationsTable.id, savedCalculation.id))
      .execute();

    expect(parseFloat(calculations[0].result)).toEqual(0.3333);
  });

  it('should handle negative numbers', async () => {
    const input: PerformCalculationInput = {
      operation: 'subtract',
      operand1: 5.0,
      operand2: 10.0
    };
    const result = -5.0;

    const savedCalculation = await saveCalculation(input, result);

    expect(savedCalculation.operand1).toEqual(5.0);
    expect(savedCalculation.operand2).toEqual(10.0);
    expect(savedCalculation.result).toEqual(-5.0);
    
    // Verify negative values are stored correctly
    const calculations = await db.select()
      .from(calculationsTable)
      .where(eq(calculationsTable.id, savedCalculation.id))
      .execute();

    expect(parseFloat(calculations[0].result)).toEqual(-5.0);
  });

  it('should handle zero values', async () => {
    const input: PerformCalculationInput = {
      operation: 'multiply',
      operand1: 0.0,
      operand2: 42.5
    };
    const result = 0.0;

    const savedCalculation = await saveCalculation(input, result);

    expect(savedCalculation.operand1).toEqual(0.0);
    expect(savedCalculation.operand2).toEqual(42.5);
    expect(savedCalculation.result).toEqual(0.0);
  });

  it('should generate unique IDs for multiple calculations', async () => {
    const input1: PerformCalculationInput = {
      operation: 'add',
      operand1: 1.0,
      operand2: 1.0
    };
    const input2: PerformCalculationInput = {
      operation: 'subtract',
      operand1: 2.0,
      operand2: 1.0
    };

    const calc1 = await saveCalculation(input1, 2.0);
    const calc2 = await saveCalculation(input2, 1.0);

    expect(calc1.id).not.toEqual(calc2.id);
    expect(calc1.created_at).toBeDefined();
    expect(calc2.created_at).toBeDefined();
  });
});