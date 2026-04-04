import {useMutation, useQueryClient} from '@tanstack/react-query';
import {api} from '@/lib/api';
import {Recipe, Review} from "@/types";
import {useAuthStore} from "@/store/useAuthStore";

export const useRateRecipe = (recipeId: string) => {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();

    return useMutation({
        mutationFn: async (data: { score: number; comment?: string }) => {
            return api.post(`/recipes/${recipeId}/rate`, data);
        },
        onSuccess: (_, variables) => {
            // 1. Вручну оновлюємо кеш конкретного рецепта
            queryClient.setQueryData(['recipe', recipeId], (oldData: Recipe | undefined) => {
                if (!oldData || !user) return oldData;

                const newReview: Review = {
                    score: variables.score,
                    comment: variables.comment,
                    rated_at: new Date().toISOString(),
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                    }
                };
                return {
                    ...oldData,
                    reviews: [newReview, ...(oldData.reviews || [])]
                };
            });
            queryClient.invalidateQueries({ queryKey: ['recipe', recipeId] });
            queryClient.invalidateQueries({ queryKey: ['recipes'] });
        },
    });
};