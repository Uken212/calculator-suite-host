import { useState, useCallback, useMemo } from 'react';
import { Calculator as CalcType, CalculatorField } from '@/types/calculator';
import { evaluate, formatResult } from '@/lib/formula-parser';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTrackCalculation } from '@/hooks/useCalculators';
import { RefreshCw } from 'lucide-react';

interface CalculatorRunnerProps {
  calculator: CalcType;
}

export function CalculatorRunner({ calculator }: CalculatorRunnerProps) {
  const { config } = calculator;
  const trackCalculation = useTrackCalculation();
  
  const initialValues = useMemo(() => {
    const values: Record<string, string | number | boolean> = {};
    config.fields?.forEach((field) => {
      values[field.id] = field.defaultValue ?? (field.type === 'checkbox' ? false : '');
    });
    return values;
  }, [config.fields]);

  const [values, setValues] = useState(initialValues);
  const [hasCalculated, setHasCalculated] = useState(false);

  const handleChange = useCallback((id: string, value: string | number | boolean) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  }, []);

  const results = useMemo(() => {
    const numericValues: Record<string, number> = {};
    Object.entries(values).forEach(([key, val]) => {
      if (typeof val === 'boolean') {
        numericValues[key] = val ? 1 : 0;
      } else {
        numericValues[key] = parseFloat(String(val)) || 0;
      }
    });

    return config.results?.map((result) => {
      const value = evaluate(result.formula, numericValues);
      return {
        ...result,
        value,
        formatted: formatResult(value, result.format, result.decimals),
      };
    }) || [];
  }, [values, config.results]);

  const handleCalculate = () => {
    setHasCalculated(true);
    const resultObj: Record<string, number> = {};
    results.forEach((r) => {
      resultObj[r.id] = r.value;
    });
    trackCalculation.mutate({
      calculatorId: calculator.id,
      inputs: values,
      result: resultObj,
    });
  };

  const handleReset = () => {
    setValues(initialValues);
    setHasCalculated(false);
  };

  const renderField = (field: CalculatorField) => {
    const value = values[field.id];

    switch (field.type) {
      case 'number':
      case 'currency':
      case 'percentage':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>
              {field.label}
              {field.unit && <span className="text-muted-foreground ml-1">({field.unit})</span>}
            </Label>
            <div className="relative">
              {field.type === 'currency' && (
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              )}
              <Input
                id={field.id}
                type="number"
                className={`calculator-input ${field.type === 'currency' ? 'pl-7' : ''}`}
                value={value as string}
                onChange={(e) => handleChange(field.id, e.target.value)}
                placeholder={field.placeholder}
                min={field.min}
                max={field.max}
                step={field.step}
              />
              {field.type === 'percentage' && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
              )}
            </div>
            {field.helpText && (
              <p className="text-xs text-muted-foreground">{field.helpText}</p>
            )}
          </div>
        );

      case 'select':
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>{field.label}</Label>
            <Select
              value={String(value)}
              onValueChange={(v) => handleChange(field.id, v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={field.placeholder || 'Select...'} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option.value} value={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'checkbox':
        return (
          <div key={field.id} className="flex items-center space-x-2">
            <Checkbox
              id={field.id}
              checked={value as boolean}
              onCheckedChange={(checked) => handleChange(field.id, !!checked)}
            />
            <Label htmlFor={field.id} className="cursor-pointer">
              {field.label}
            </Label>
          </div>
        );

      case 'range':
        return (
          <div key={field.id} className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor={field.id}>{field.label}</Label>
              <span className="text-sm font-mono text-muted-foreground">
                {value}
                {field.unit && ` ${field.unit}`}
              </span>
            </div>
            <Slider
              id={field.id}
              value={[Number(value) || field.min || 0]}
              onValueChange={([v]) => handleChange(field.id, v)}
              min={field.min || 0}
              max={field.max || 100}
              step={field.step || 1}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="grid gap-6">
          {config.fields?.map(renderField)}
        </div>
        
        <div className="flex gap-3 mt-6">
          <Button onClick={handleCalculate} className="flex-1">
            Calculate
          </Button>
          <Button variant="outline" size="icon" onClick={handleReset}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      {hasCalculated && results.length > 0 && (
        <Card className="p-6 animate-slide-up">
          <h3 className="font-semibold mb-4">Results</h3>
          <div className="space-y-4">
            {results.map((result) => (
              <div
                key={result.id}
                className={`flex justify-between items-center p-3 rounded-lg ${
                  result.highlight
                    ? 'result-display'
                    : 'bg-secondary'
                }`}
              >
                <span className="text-muted-foreground">{result.label}</span>
                <span className={`font-mono font-semibold ${result.highlight ? 'text-xl' : ''}`}>
                  {result.formatted}
                  {result.unit && <span className="text-sm ml-1">{result.unit}</span>}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}