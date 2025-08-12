import { z } from 'zod';

// Calculator operation schema
export const calculationSchema = z.object({
  id: z.number(),
  operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
  operand1: z.number(),
  operand2: z.number(),
  result: z.number(),
  created_at: z.coerce.date()
});

export type Calculation = z.infer<typeof calculationSchema>;

// Input schema for performing calculations
export const performCalculationInputSchema = z.object({
  operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
  operand1: z.number(),
  operand2: z.number()
});

export type PerformCalculationInput = z.infer<typeof performCalculationInputSchema>;

// Schema for calculation result
export const calculationResultSchema = z.object({
  operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
  operand1: z.number(),
  operand2: z.number(),
  result: z.number()
});

export type CalculationResult = z.infer<typeof calculationResultSchema>;