import {useQuery} from '@tanstack/react-query';
import {api} from '@/lib/api';
import {Recipe} from '@/types';

interface UseRecipesParams {
    isSafe?: boolean;
    ingredients?: string[];
}

export const useRecipes = ({ isSafe = false, ingredients = [] }: UseRecipesParams = {}) => {
    return useQuery({
        queryKey: ['recipes', { isSafe, ingredients }],
        queryFn: async () => {
            if (isSafe) {
                const { data } = await api.get<Recipe[]>('/recipes/search/safe');
                return data;
            }
            if (ingredients.length > 0) {
                const { data } = await api.get<Recipe[]>('/recipes/search', {
                    params: { ingredients },
                });
                return data;
            }
            const { data } = await api.get<Recipe[]>('/recipes');
            return data;
        },
    });
};
