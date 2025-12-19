export type FieldType = 'number' | 'select' | 'checkbox' | 'range' | 'currency' | 'percentage';

export interface FieldOption {
  label: string;
  value: string | number;
}

export interface CalculatorField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  defaultValue?: string | number | boolean;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: FieldOption[];
  required?: boolean;
  helpText?: string;
}

export interface CalculatorResult {
  id: string;
  label: string;
  formula: string;
  unit?: string;
  format?: 'number' | 'currency' | 'percentage' | 'time';
  decimals?: number;
  highlight?: boolean;
}

export interface CalculatorConfig {
  fields: CalculatorField[];
  results: CalculatorResult[];
}

export interface Calculator {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  config: CalculatorConfig;
  meta_title: string | null;
  meta_description: string | null;
  is_premium: boolean;
  is_published: boolean;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export interface CalculatorCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  created_at: string;
}

export interface CalculatorAnalytic {
  id: string;
  calculator_id: string;
  session_id: string | null;
  ip_hash: string | null;
  inputs: Record<string, unknown> | null;
  result: Record<string, unknown> | null;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export type AppRole = 'admin' | 'editor' | 'user';

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
}