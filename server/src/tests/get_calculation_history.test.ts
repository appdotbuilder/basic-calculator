import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { calculationsTable } from '../db/schema';
import { getCalculationHistory } from '../handlers/get_calculation_history';

describe('getCalculationHistory', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no calculations exist', async () => {
    const result = await getCalculationHistory();

    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  it('should return all calculations ordered by newest first', async () => {
    // Insert test calculations
    await db.insert(calculationsTable).values([
      {
        operation: 'add',
        operand1: '10.5',
        operand2: '5.25',
        result: '15.75'
      },
      {
        operation: 'multiply',
        operand1: '3.0',
        operand2: '4.0',
        result: '12.0'
      },
      {
        operation: 'subtract',
        operand1: '20.0',
        operand2: '8.5',
        result: '11.5'
      }
    ]).execute();

    const result = await getCalculationHistory();

    expect(result).toHaveLength(3);
    
    // Verify all calculations are returned with proper numeric conversions
    expect(result[0].operation).toBeDefined();
    expect(typeof result[0].operand1).toBe('number');
    expect(typeof result[0].operand2).toBe('number');
    expect(typeof result[0].result).toBe('number');
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);

    // Verify ordering (newest first) by checking that the first result
    // has the latest created_at timestamp
    expect(result[0].created_at.getTime()).toBeGreaterThanOrEqual(result[1].created_at.getTime());
    expect(result[1].created_at.getTime()).toBeGreaterThanOrEqual(result[2].created_at.getTime());
  });

  it('should return single calculation correctly', async () => {
    // Insert single test calculation
    await db.insert(calculationsTable).values({
      operation: 'divide',
      operand1: '15.75',
      operand2: '3.15',
      result: '5.0'
    }).execute();

    const result = await getCalculationHistory();

    expect(result).toHaveLength(1);
    expect(result[0].operation).toBe('divide');
    expect(result[0].operand1).toBe(15.75);
    expect(result[0].operand2).toBe(3.15);
    expect(result[0].result).toBe(5.0);
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle all operation types correctly', async () => {
    // Insert calculations for all operation types
    await db.insert(calculationsTable).values([
      {
        operation: 'add',
        operand1: '1.0',
        operand2: '2.0',
        result: '3.0'
      },
      {
        operation: 'subtract',
        operand1: '5.0',
        operand2: '3.0',
        result: '2.0'
      },
      {
        operation: 'multiply',
        operand1: '4.0',
        operand2: '3.0',
        result: '12.0'
      },
      {
        operation: 'divide',
        operand1: '10.0',
        operand2: '2.0',
        result: '5.0'
      }
    ]).execute();

    const result = await getCalculationHistory();

    expect(result).toHaveLength(4);
    
    // Check that all operation types are present
    const operations = result.map(calc => calc.operation);
    expect(operations).toContain('add');
    expect(operations).toContain('subtract');
    expect(operations).toContain('multiply');
    expect(operations).toContain('divide');

    // Verify all results have proper numeric types
    result.forEach(calculation => {
      expect(typeof calculation.operand1).toBe('number');
      expect(typeof calculation.operand2).toBe('number');
      expect(typeof calculation.result).toBe('number');
      expect(calculation.id).toBeGreaterThan(0);
      expect(calculation.created_at).toBeInstanceOf(Date);
    });
  });

  it('should handle decimal precision correctly', async () => {
    // Insert calculation with high precision decimals
    await db.insert(calculationsTable).values({
      operation: 'add',
      operand1: '1.2345',
      operand2: '2.6789',
      result: '3.9134'
    }).execute();

    const result = await getCalculationHistory();

    expect(result).toHaveLength(1);
    expect(result[0].operand1).toBe(1.2345);
    expect(result[0].operand2).toBe(2.6789);
    expect(result[0].result).toBe(3.9134);
  });
});