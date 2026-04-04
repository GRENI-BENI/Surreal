import {useQuery} from '@tanstack/react-query';
import {api} from '@/lib/api';
import {Recipe} from '@/types';

export const useRecipe = (id: string) => {
    return useQuery({
        queryKey: ['recipe', id],
        queryFn: async () => {
            const { data } = await api.get<Recipe>(`/recipes/${id}`);
            return data;
        },
        enabled: !!id,
    });
};