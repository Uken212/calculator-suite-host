/**
 * Safe formula parser - no eval()
 * Supports: +, -, *, /, ^, (), and common math functions
 */

type TokenType = 'number' | 'operator' | 'function' | 'variable' | 'lparen' | 'rparen' | 'comma';

interface Token {
  type: TokenType;
  value: string | number;
}

const OPERATORS: Record<string, { precedence: number; associativity: 'left' | 'right' }> = {
  '+': { precedence: 1, associativity: 'left' },
  '-': { precedence: 1, associativity: 'left' },
  '*': { precedence: 2, associativity: 'left' },
  '/': { precedence: 2, associativity: 'left' },
  '^': { precedence: 3, associativity: 'right' },
};

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  log: Math.log,
  log10: Math.log10,
  exp: Math.exp,
  pow: Math.pow,
  min: Math.min,
  max: Math.max,
  // Financial functions
  pmt: (rate: number, nper: number, pv: number) => {
    if (rate === 0) return pv / nper;
    return (rate * pv) / (1 - Math.pow(1 + rate, -nper));
  },
  fv: (rate: number, nper: number, pmt: number, pv: number = 0) => {
    if (rate === 0) return -(pv + pmt * nper);
    return -(pv * Math.pow(1 + rate, nper) + pmt * ((Math.pow(1 + rate, nper) - 1) / rate));
  },
  pv: (rate: number, nper: number, pmt: number, fv: number = 0) => {
    if (rate === 0) return -(fv + pmt * nper);
    return -(fv / Math.pow(1 + rate, nper) + pmt * ((1 - Math.pow(1 + rate, -nper)) / rate));
  },
  // Conditional
  if: (condition: number, trueVal: number, falseVal: number) => condition ? trueVal : falseVal,
};

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];

    // Skip whitespace
    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Numbers (including decimals)
    if (/[\d.]/.test(char)) {
      let num = '';
      while (i < expression.length && /[\d.]/.test(expression[i])) {
        num += expression[i++];
      }
      tokens.push({ type: 'number', value: parseFloat(num) });
      continue;
    }

    // Operators
    if (char in OPERATORS) {
      // Handle negative numbers
      if (char === '-' && (tokens.length === 0 || 
          tokens[tokens.length - 1].type === 'lparen' ||
          tokens[tokens.length - 1].type === 'operator' ||
          tokens[tokens.length - 1].type === 'comma')) {
        let num = '-';
        i++;
        while (i < expression.length && /[\d.]/.test(expression[i])) {
          num += expression[i++];
        }
        if (num.length > 1) {
          tokens.push({ type: 'number', value: parseFloat(num) });
          continue;
        }
        i--;
      }
      tokens.push({ type: 'operator', value: char });
      i++;
      continue;
    }

    // Parentheses
    if (char === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }

    if (char === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }

    // Comma
    if (char === ',') {
      tokens.push({ type: 'comma', value: ',' });
      i++;
      continue;
    }

    // Functions and variables (alphanumeric + underscore)
    if (/[a-zA-Z_]/.test(char)) {
      let name = '';
      while (i < expression.length && /[a-zA-Z0-9_]/.test(expression[i])) {
        name += expression[i++];
      }
      
      const lowerName = name.toLowerCase();
      if (lowerName in FUNCTIONS) {
        tokens.push({ type: 'function', value: lowerName });
      } else {
        tokens.push({ type: 'variable', value: name });
      }
      continue;
    }

    throw new Error(`Unexpected character: ${char}`);
  }

  return tokens;
}

// Shunting-yard algorithm for converting to RPN
function toRPN(tokens: Token[]): Token[] {
  const output: Token[] = [];
  const operatorStack: Token[] = [];

  for (const token of tokens) {
    switch (token.type) {
      case 'number':
      case 'variable':
        output.push(token);
        break;

      case 'function':
        operatorStack.push(token);
        break;

      case 'comma':
        while (operatorStack.length && operatorStack[operatorStack.length - 1].type !== 'lparen') {
          output.push(operatorStack.pop()!);
        }
        break;

      case 'operator': {
        const op1 = OPERATORS[token.value as string];
        while (operatorStack.length) {
          const top = operatorStack[operatorStack.length - 1];
          if (top.type === 'operator') {
            const op2 = OPERATORS[top.value as string];
            if ((op1.associativity === 'left' && op1.precedence <= op2.precedence) ||
                (op1.associativity === 'right' && op1.precedence < op2.precedence)) {
              output.push(operatorStack.pop()!);
              continue;
            }
          }
          break;
        }
        operatorStack.push(token);
        break;
      }

      case 'lparen':
        operatorStack.push(token);
        break;

      case 'rparen':
        while (operatorStack.length && operatorStack[operatorStack.length - 1].type !== 'lparen') {
          output.push(operatorStack.pop()!);
        }
        if (operatorStack.length && operatorStack[operatorStack.length - 1].type === 'lparen') {
          operatorStack.pop();
        }
        if (operatorStack.length && operatorStack[operatorStack.length - 1].type === 'function') {
          output.push(operatorStack.pop()!);
        }
        break;
    }
  }

  while (operatorStack.length) {
    output.push(operatorStack.pop()!);
  }

  return output;
}

// Evaluate RPN
function evaluateRPN(rpn: Token[], variables: Record<string, number>): number {
  const stack: number[] = [];

  for (const token of rpn) {
    switch (token.type) {
      case 'number':
        stack.push(token.value as number);
        break;

      case 'variable': {
        const varName = token.value as string;
        if (!(varName in variables)) {
          throw new Error(`Unknown variable: ${varName}`);
        }
        stack.push(variables[varName]);
        break;
      }

      case 'operator': {
        const b = stack.pop()!;
        const a = stack.pop()!;
        switch (token.value) {
          case '+': stack.push(a + b); break;
          case '-': stack.push(a - b); break;
          case '*': stack.push(a * b); break;
          case '/': stack.push(a / b); break;
          case '^': stack.push(Math.pow(a, b)); break;
        }
        break;
      }

      case 'function': {
        const funcName = token.value as string;
        const func = FUNCTIONS[funcName];
        const argCount = func.length;
        const args = stack.splice(-argCount, argCount);
        stack.push(func(...args));
        break;
      }
    }
  }

  return stack[0];
}

export function evaluate(expression: string, variables: Record<string, number> = {}): number {
  try {
    const tokens = tokenize(expression);
    const rpn = toRPN(tokens);
    const result = evaluateRPN(rpn, variables);
    return isFinite(result) ? result : 0;
  } catch (error) {
    console.error('Formula evaluation error:', error);
    return 0;
  }
}

export function formatResult(value: number, format?: string, decimals: number = 2): string {
  if (!isFinite(value)) return '—';

  switch (format) {
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(value);
    
    case 'percentage':
      return new Intl.NumberFormat('en-US', {
        style: 'percent',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(value / 100);
    
    case 'time':
      const hours = Math.floor(value);
      const minutes = Math.round((value - hours) * 60);
      return `${hours}h ${minutes}m`;
    
    default:
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: decimals,
      }).format(value);
  }
}