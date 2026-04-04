import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Recipe, Ingredient } from '@/types';

export const useProfile = () => {
    const queryClient = useQueryClient();

    const allergies = useQuery({
        queryKey: ['allergies'],
        queryFn: async () => {
            const { data } = await api.get<Ingredient[]>('/users/me/allergies');
            return data;
        }
    });

    const allIngredients = useQuery({
        queryKey: ['ingredients'],
        queryFn: async () => {
            const { data } = await api.get<Ingredient[]>('/ingredients');
            return data;
        }
    });

    const addAllergy = useMutation({
        mutationFn: (ingId: string) => api.post(`/users/me/allergies/${ingId}`),
        onSuccess: () => {
            return queryClient.invalidateQueries({ queryKey: ['allergies'] });
        },
    });

    const savedRecipes = useQuery({
        queryKey: ['saved-recipes'],
        queryFn: async () => {
            const { data } = await api.get<Recipe[]>('/users/me/saved-recipes');
            return data;
        },
    });

    const removeAllergy = useMutation({
        mutationFn: (ingId: string) => api.delete(`/users/me/allergies/${ingId}`),
        onSuccess: () => {
            return queryClient.invalidateQueries({ queryKey: ['allergies'] });
        },
    });

    const toggleSaveRecipe = useMutation({
        mutationFn: async ({ recipeId, isSaved }: { recipeId: string; isSaved: boolean }) => {
            if (isSaved) {
                return api.delete(`/recipes/${recipeId}/save`);
            } else {
                return api.post(`/recipes/${recipeId}/save`);
            }
        },
        onSuccess: () => {
            return queryClient.invalidateQueries({ queryKey: ['saved-recipes'] });
        },
    });

    return { allergies, allIngredients, addAllergy, savedRecipes, removeAllergy, toggleSaveRecipe };
};