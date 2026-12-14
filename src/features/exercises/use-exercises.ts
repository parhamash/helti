import { useQuery } from '@tanstack/react-query';

import { getSupabaseClient } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

export type Exercise = Database['public']['Tables']['exercises']['Row'];

export const exerciseQueryKeys = {
  all: ['exercises'] as const,
};

async function fetchExercises(): Promise<Exercise[]> {
  const { data, error } = await getSupabaseClient()
    .from('exercises')
    .select('*')
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export function useExercises() {
  return useQuery({
    queryKey: exerciseQueryKeys.all,
    queryFn: fetchExercises,
  });
}
