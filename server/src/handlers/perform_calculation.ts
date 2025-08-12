import { db } from '../db';
import { calculationsTable } from '../db/schema';
import { type PerformCalculationInput, type CalculationResult } from '../schema';

export const performCalculation = async (input: PerformCalculationInput): Promise<CalculationResult> => {
  try {
    let result: number;
    
    // Perform the calculation based on operation type
    switch (input.operation) {
      case 'add':
        result = input.operand1 + input.operand2;
        break;
      case 'subtract':
        result = input.operand1 - input.operand2;
        break;
      case 'multiply':
        result = input.operand1 * input.operand2;
        break;
      case 'divide':
        if (input.operand2 === 0) {
          throw new Error('Division by zero is not allowed');
        }
        result = input.operand1 / input.operand2;
        break;
      default:
        throw new Error('Invalid operation');
    }
    
    // Store the calculation in the database
    await db.insert(calculationsTable)
      .values({
        operation: input.operation,
        operand1: input.operand1.toString(), // Convert number to string for numeric column
        operand2: input.operand2.toString(), // Convert number to string for numeric column
        result: result.toString() // Convert number to string for numeric column
      })
      .execute();
    
    return {
      operation: input.operation,
      operand1: input.operand1,
      operand2: input.operand2,
      result: result
    };
  } catch (error) {
    console.error('Calculation failed:', error);
    throw error;
  }
};