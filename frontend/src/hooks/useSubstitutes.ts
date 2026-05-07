import {useQueries} from '@tanstack/react-query';
import {api} from '@/lib/api';
import {Ingredient} from '@/types';

export interface Substitute {
    ingredient: Ingredient;
    note?: string;
}

// Fetches substitutes for many ingredients in parallel and exposes the result
// as a Map keyed by ingredient id, so callers can decide per-row whether to
// render a substitutes trigger.
export const useSubstitutes = (ingredientIds: string[]) => {
    const queries = useQueries({
        queries: ingredientIds.map((id) => ({
            queryKey: ['substitutes', id],
            queryFn: async () => {
                const tail = id.includes(':') ? id.split(':')[1] : id;
                const {data} = await api.get<Substitute[]>(`/ingredients/${tail}/substitutes`);
                return data;
            },
            staleTime: 5 * 60 * 1000,
        })),
    });

    const substitutesById = new Map<string, Substitute[]>();
    ingredientIds.forEach((id, idx) => {
        substitutesById.set(id, queries[idx].data || []);
    });

    return {
        substitutesById,
        isLoading: queries.some((q) => q.isLoading),
    };
};
