import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Calculator, CalculatorCategory, CalculatorConfig } from '@/types/calculator';
import { Json } from '@/integrations/supabase/types';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('calculator_categories')
        .select('*')
        .order('display_order');
      
      if (error) throw error;
      return data as CalculatorCategory[];
    },
  });
}

export function useCalculators(categorySlug?: string) {
  return useQuery({
    queryKey: ['calculators', categorySlug],
    queryFn: async () => {
      let query = supabase
        .from('calculators')
        .select(`
          *,
          calculator_categories(name, slug, icon)
        `)
        .eq('is_published', true)
        .order('name');
      
      if (categorySlug) {
        const { data: category } = await supabase
          .from('calculator_categories')
          .select('id')
          .eq('slug', categorySlug)
          .single();
        
        if (category) {
          query = query.eq('category_id', category.id);
        }
      }
      
      const { data, error } = await query;
      if (error) throw error;
      
      return data.map(calc => ({
        ...calc,
        config: calc.config as unknown as CalculatorConfig,
      })) as (Calculator & { calculator_categories: { name: string; slug: string; icon: string } | null })[];
    },
  });
}

export function useCalculator(slug: string) {
  return useQuery({
    queryKey: ['calculator', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('calculators')
        .select(`
          *,
          calculator_categories(name, slug, icon)
        `)
        .eq('slug', slug)
        .single();
      
      if (error) throw error;
      
      return {
        ...data,
        config: data.config as unknown as CalculatorConfig,
      } as Calculator & { calculator_categories: { name: string; slug: string; icon: string } | null };
    },
    enabled: !!slug,
  });
}

export function useSearchCalculators(query: string) {
  return useQuery({
    queryKey: ['search-calculators', query],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('calculators')
        .select(`
          id, name, slug, description,
          calculator_categories(name, slug, icon)
        `)
        .eq('is_published', true)
        .ilike('name', `%${query}%`)
        .limit(10);
      
      if (error) throw error;
      return data;
    },
    enabled: query.length >= 2,
  });
}

export function useTrackCalculation() {
  return useMutation({
    mutationFn: async ({
      calculatorId,
      inputs,
      result,
    }: {
      calculatorId: string;
      inputs: Record<string, unknown>;
      result: Record<string, unknown>;
    }) => {
      const sessionId = sessionStorage.getItem('calc_session') || crypto.randomUUID();
      sessionStorage.setItem('calc_session', sessionId);
      
      const { error } = await supabase.from('calculator_analytics').insert({
        calculator_id: calculatorId,
        session_id: sessionId,
        inputs: inputs as Json,
        result: result as Json,
      });
      
      if (error) throw error;
    },
  });
}

// Admin hooks
export function useAllCalculators() {
  return useQuery({
    queryKey: ['admin-calculators'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('calculators')
        .select(`
          *,
          calculator_categories(name, slug)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      return data.map(calc => ({
        ...calc,
        config: calc.config as unknown as CalculatorConfig,
      })) as (Calculator & { calculator_categories: { name: string; slug: string } | null })[];
    },
  });
}

export function useCreateCalculator() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (calculator: Partial<Calculator>) => {
      const { data, error } = await supabase
        .from('calculators')
        .insert({
          name: calculator.name!,
          slug: calculator.slug!,
          description: calculator.description,
          category_id: calculator.category_id,
          config: calculator.config as unknown as Json,
          meta_title: calculator.meta_title,
          meta_description: calculator.meta_description,
          is_premium: calculator.is_premium,
          is_published: calculator.is_published,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calculators'] });
      queryClient.invalidateQueries({ queryKey: ['admin-calculators'] });
    },
  });
}

export function useUpdateCalculator() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Calculator> & { id: string }) => {
      const { data, error } = await supabase
        .from('calculators')
        .update({
          name: updates.name,
          slug: updates.slug,
          description: updates.description,
          category_id: updates.category_id,
          config: updates.config as unknown as Json,
          meta_title: updates.meta_title,
          meta_description: updates.meta_description,
          is_premium: updates.is_premium,
          is_published: updates.is_published,
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calculators'] });
      queryClient.invalidateQueries({ queryKey: ['admin-calculators'] });
      queryClient.invalidateQueries({ queryKey: ['calculator'] });
    },
  });
}

export function useDeleteCalculator() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('calculators')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calculators'] });
      queryClient.invalidateQueries({ queryKey: ['admin-calculators'] });
    },
  });
}