'use client'
import {useRecipes} from '@/hooks/useRecipes';
import {RecipeCard} from '@/components/RecipeCard';
import {Skeleton} from '@/components/ui/skeleton';

export default function HomePage() {
  const { data: recipes, isLoading, error } = useRecipes();

  if (error) return <div className="text-center p-10 text-red-500">Помилка завантаження рецептів</div>;

  return (
      <div className="py-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Всі рецепти</h1>
            <p className="text-muted-foreground mt-2">Знайдіть ідеальну страву на сьогодні</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="h-50 w-full rounded-xl" />
                    <Skeleton className="h-4 w-62.5" />
                    <Skeleton className="h-4 w-50" />
                  </div>
              ))
          ) : (
              recipes?.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
              ))
          )}
        </div>
      </div>
  );
}