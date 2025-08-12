import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { calculationsTable } from '../db/schema';
import { type PerformCalculationInput } from '../schema';
import { performCalculation } from '../handlers/perform_calculation';
import { eq } from 'drizzle-orm';

describe('performCalculation', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should perform addition correctly', async () => {
    const input: PerformCalculationInput = {
      operation: 'add',
      operand1: 10,
      operand2: 5
    };

    const result = await performCalculation(input);

    expect(result.operation).toEqual('add');
    expect(result.operand1).toEqual(10);
    expect(result.operand2).toEqual(5);
    expect(result.result).toEqual(15);
  });

  it('should perform subtraction correctly', async () => {
    const input: PerformCalculationInput = {
      operation: 'subtract',
      operand1: 20,
      operand2: 8
    };

    const result = await performCalculation(input);

    expect(result.operation).toEqual('subtract');
    expect(result.operand1).toEqual(20);
    expect(result.operand2).toEqual(8);
    expect(result.result).toEqual(12);
  });

  it('should perform multiplication correctly', async () => {
    const input: PerformCalculationInput = {
      operation: 'multiply',
      operand1: 7,
      operand2: 3
    };

    const result = await performCalculation(input);

    expect(result.operation).toEqual('multiply');
    expect(result.operand1).toEqual(7);
    expect(result.operand2).toEqual(3);
    expect(result.result).toEqual(21);
  });

  it('should perform division correctly', async () => {
    const input: PerformCalculationInput = {
      operation: 'divide',
      operand1: 15,
      operand2: 3
    };

    const result = await performCalculation(input);

    expect(result.operation).toEqual('divide');
    expect(result.operand1).toEqual(15);
    expect(result.operand2).toEqual(3);
    expect(result.result).toEqual(5);
  });

  it('should handle decimal numbers correctly', async () => {
    const input: PerformCalculationInput = {
      operation: 'add',
      operand1: 10.5,
      operand2: 5.25
    };

    const result = await performCalculation(input);

    expect(result.operation).toEqual('add');
    expect(result.operand1).toEqual(10.5);
    expect(result.operand2).toEqual(5.25);
    expect(result.result).toEqual(15.75);
  });

  it('should throw error for division by zero', async () => {
    const input: PerformCalculationInput = {
      operation: 'divide',
      operand1: 10,
      operand2: 0
    };

    await expect(performCalculation(input)).rejects.toThrow(/division by zero/i);
  });

  it('should store calculation in database', async () => {
    const input: PerformCalculationInput = {
      operation: 'multiply',
      operand1: 6,
      operand2: 7
    };

    await performCalculation(input);

    // Query the database to verify the calculation was stored
    const calculations = await db.select()
      .from(calculationsTable)
      .where(eq(calculationsTable.operation, 'multiply'))
      .execute();

    expect(calculations).toHaveLength(1);
    expect(calculations[0].operation).toEqual('multiply');
    expect(parseFloat(calculations[0].operand1)).toEqual(6);
    expect(parseFloat(calculations[0].operand2)).toEqual(7);
    expect(parseFloat(calculations[0].result)).toEqual(42);
    expect(calculations[0].created_at).toBeInstanceOf(Date);
  });

  it('should store multiple calculations in database', async () => {
    const inputs: PerformCalculationInput[] = [
      { operation: 'add', operand1: 1, operand2: 2 },
      { operation: 'subtract', operand1: 10, operand2: 5 },
      { operation: 'multiply', operand1: 3, operand2: 4 }
    ];

    // Perform multiple calculations
    for (const input of inputs) {
      await performCalculation(input);
    }

    // Verify all calculations were stored
    const calculations = await db.select()
      .from(calculationsTable)
      .execute();

    expect(calculations).toHaveLength(3);

    // Check addition calculation
    const addResult = calculations.find(calc => calc.operation === 'add');
    expect(addResult).toBeDefined();
    expect(parseFloat(addResult!.operand1)).toEqual(1);
    expect(parseFloat(addResult!.operand2)).toEqual(2);
    expect(parseFloat(addResult!.result)).toEqual(3);

    // Check subtraction calculation
    const subtractResult = calculations.find(calc => calc.operation === 'subtract');
    expect(subtractResult).toBeDefined();
    expect(parseFloat(subtractResult!.operand1)).toEqual(10);
    expect(parseFloat(subtractResult!.operand2)).toEqual(5);
    expect(parseFloat(subtractResult!.result)).toEqual(5);

    // Check multiplication calculation
    const multiplyResult = calculations.find(calc => calc.operation === 'multiply');
    expect(multiplyResult).toBeDefined();
    expect(parseFloat(multiplyResult!.operand1)).toEqual(3);
    expect(parseFloat(multiplyResult!.operand2)).toEqual(4);
    expect(parseFloat(multiplyResult!.result)).toEqual(12);
  });

  it('should handle precision correctly for division', async () => {
    const input: PerformCalculationInput = {
      operation: 'divide',
      operand1: 10,
      operand2: 3
    };

    const result = await performCalculation(input);

    expect(result.operation).toEqual('divide');
    expect(result.operand1).toEqual(10);
    expect(result.operand2).toEqual(3);
    expect(result.result).toBeCloseTo(3.3333, 4);

    // Verify database storage
    const calculations = await db.select()
      .from(calculationsTable)
      .where(eq(calculationsTable.operation, 'divide'))
      .execute();

    expect(calculations).toHaveLength(1);
    expect(parseFloat(calculations[0].result)).toBeCloseTo(3.3333, 4);
  });
});