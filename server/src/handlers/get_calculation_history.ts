import { db } from '../db';
import { calculationsTable } from '../db/schema';
import { type Calculation } from '../schema';
import { desc } from 'drizzle-orm';

export async function getCalculationHistory(): Promise<Calculation[]> {
  try {
    // Query all calculations ordered by creation date (newest first)
    const results = await db.select()
      .from(calculationsTable)
      .orderBy(desc(calculationsTable.created_at))
      .execute();

    // Convert numeric fields back to numbers before returning
    return results.map(calculation => ({
      ...calculation,
      operand1: parseFloat(calculation.operand1), // Convert string back to number
      operand2: parseFloat(calculation.operand2), // Convert string back to number
      result: parseFloat(calculation.result) // Convert string back to number
    }));
  } catch (error) {
    console.error('Failed to fetch calculation history:', error);
    throw error;
  }
}