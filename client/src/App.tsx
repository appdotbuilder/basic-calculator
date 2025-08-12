import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/utils/trpc';
import { useState, useCallback } from 'react';
import type { PerformCalculationInput, CalculationResult } from '../../server/src/schema';

function App() {
  const [display, setDisplay] = useState<string>('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<'add' | 'subtract' | 'multiply' | 'divide' | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inputNumber = useCallback((num: string) => {
    if (waitingForOperand) {
      setDisplay(num);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
    setError(null);
  }, [display, waitingForOperand]);

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
    setError(null);
  }, [display, waitingForOperand]);

  const clear = useCallback(() => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
    setLastResult(null);
    setError(null);
  }, []);

  const performOperation = useCallback(async (nextOperation?: 'add' | 'subtract' | 'multiply' | 'divide') => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue || 0;
      
      setIsLoading(true);
      setError(null);

      try {
        const calculationInput: PerformCalculationInput = {
          operation,
          operand1: currentValue,
          operand2: inputValue
        };

        const result = await trpc.performCalculation.mutate(calculationInput);
        
        setDisplay(String(result.result));
        setPreviousValue(result.result);
        setLastResult(result);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Calculation failed';
        setError(errorMessage);
        setDisplay('Error');
        setPreviousValue(null);
      } finally {
        setIsLoading(false);
      }
    }

    setWaitingForOperand(true);
    setOperation(nextOperation || null);
  }, [display, previousValue, operation]);

  const calculate = useCallback(() => {
    performOperation();
  }, [performOperation]);

  const handleOperationClick = useCallback((op: 'add' | 'subtract' | 'multiply' | 'divide') => {
    performOperation(op);
  }, [performOperation]);

  const getOperationSymbol = (op: string) => {
    switch (op) {
      case 'add': return '+';
      case 'subtract': return '−';
      case 'multiply': return '×';
      case 'divide': return '÷';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 flex items-center justify-center">
      <div className="w-full max-w-md">
        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-800">🧮 Calculator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Display */}
            <div className="bg-gray-900 text-white p-4 rounded-lg">
              <div className="text-right">
                {lastResult && !error && (
                  <div className="text-sm text-gray-400 mb-1">
                    {lastResult.operand1} {getOperationSymbol(lastResult.operation)} {lastResult.operand2} =
                  </div>
                )}
                <div className="text-3xl font-mono break-all">
                  {isLoading ? '...' : display}
                </div>
                {error && (
                  <div className="text-sm text-red-400 mt-1">
                    {error}
                  </div>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-4 gap-3">
              {/* Row 1 */}
              <Button 
                variant="outline" 
                className="h-14 text-lg bg-red-50 hover:bg-red-100"
                onClick={clear}
              >
                C
              </Button>
              <div></div>
              <div></div>
              <Button 
                variant="outline" 
                className="h-14 text-lg bg-orange-50 hover:bg-orange-100"
                onClick={() => handleOperationClick('divide')}
                disabled={isLoading}
              >
                ÷
              </Button>

              {/* Row 2 */}
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('7')}
                disabled={isLoading}
              >
                7
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('8')}
                disabled={isLoading}
              >
                8
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('9')}
                disabled={isLoading}
              >
                9
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg bg-orange-50 hover:bg-orange-100"
                onClick={() => handleOperationClick('multiply')}
                disabled={isLoading}
              >
                ×
              </Button>

              {/* Row 3 */}
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('4')}
                disabled={isLoading}
              >
                4
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('5')}
                disabled={isLoading}
              >
                5
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('6')}
                disabled={isLoading}
              >
                6
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg bg-orange-50 hover:bg-orange-100"
                onClick={() => handleOperationClick('subtract')}
                disabled={isLoading}
              >
                −
              </Button>

              {/* Row 4 */}
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('1')}
                disabled={isLoading}
              >
                1
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('2')}
                disabled={isLoading}
              >
                2
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={() => inputNumber('3')}
                disabled={isLoading}
              >
                3
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg bg-orange-50 hover:bg-orange-100"
                onClick={() => handleOperationClick('add')}
                disabled={isLoading}
              >
                +
              </Button>

              {/* Row 5 */}
              <Button 
                variant="outline" 
                className="h-14 text-lg col-span-2"
                onClick={() => inputNumber('0')}
                disabled={isLoading}
              >
                0
              </Button>
              <Button 
                variant="outline" 
                className="h-14 text-lg"
                onClick={inputDecimal}
                disabled={isLoading}
              >
                .
              </Button>
              <Button 
                className="h-14 text-lg bg-blue-600 hover:bg-blue-700"
                onClick={calculate}
                disabled={isLoading}
              >
                =
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default App;