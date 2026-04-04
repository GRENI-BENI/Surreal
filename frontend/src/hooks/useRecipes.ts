import {useQuery} from '@tanstack/react-query';
import {api} from '@/lib/api';
import {Recipe} from '@/types';

export const useRecipes = () => {
    return useQuery({
        queryKey: ['recipes'],
        queryFn: async () => {
            const { data } = await api.get<Recipe[]>('/recipes');
            return data;
        },
    });
};