import { db } from '../db';
import { calculationsTable } from '../db/schema';
import { type PerformCalculationInput, type Calculation } from '../schema';

export const saveCalculation = async (input: PerformCalculationInput, result: number): Promise<Calculation> => {
  try {
    // Insert calculation record
    const insertResult = await db.insert(calculationsTable)
      .values({
        operation: input.operation,
        operand1: input.operand1.toString(), // Convert number to string for numeric column
        operand2: input.operand2.toString(), // Convert number to string for numeric column
        result: result.toString() // Convert number to string for numeric column
      })
      .returning()
      .execute();

    // Convert numeric fields back to numbers before returning
    const calculation = insertResult[0];
    return {
      ...calculation,
      operand1: parseFloat(calculation.operand1), // Convert string back to number
      operand2: parseFloat(calculation.operand2), // Convert string back to number
      result: parseFloat(calculation.result) // Convert string back to number
    };
  } catch (error) {
    console.error('Calculation save failed:', error);
    throw error;
  }
};