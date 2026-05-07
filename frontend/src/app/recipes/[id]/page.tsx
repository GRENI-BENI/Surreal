'use client'
import {useParams, useRouter} from 'next/navigation';
import Image from 'next/image';
import {ChefHat, ChevronLeft, Clock, Dna, Droplets, Flame, Heart, Star, Users, Utensils, Wheat} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Separator} from '@/components/ui/separator';
import {useRecipe} from '@/hooks/useRecipe';
import {useProfile} from '@/hooks/useProfile';
import {useSubstitutes} from '@/hooks/useSubstitutes';
import {useAuthStore} from '@/store/useAuthStore';
import {ReviewForm} from './ReviewForm'; // Створимо цей компонент окремо
import {SubstitutesPopover} from './SubstitutesPopover';
import {cn} from '@/lib/utils';

export default function RecipePage() {
    const { id } = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const { data: recipe, isLoading, error } = useRecipe(id as string);
    const { savedRecipes, toggleSaveRecipe } = useProfile();

    // Pre-fetch substitutes for every ingredient so we can hide the trigger
    // for ingredients that have none. Hook order is stable across renders.
    const ingredientIds = recipe?.ingredients?.map(i => i.ingredient.id) ?? [];
    const { substitutesById } = useSubstitutes(ingredientIds);

    const isSaved = savedRecipes.data?.some(r => r.id === recipe?.id) || false;

    if (isLoading) return <div className="p-20 text-center animate-pulse">Loading masterpiece...</div>;
    if (error || !recipe) return <div className="p-20 text-center">Recipe escaped from the kitchen (not found)</div>;

    return (
        <div className="max-w-6xl mx-auto py-10 px-4">
            <Button
                variant="ghost"
                className="mb-6 -ml-4 text-muted-foreground hover:text-orange-600 transition-colors"
                onClick={() => router.back()}
            >
                <ChevronLeft className="w-4 h-4 mr-2" /> Back to recipes
            </Button>

            <div className="grid md:grid-cols-2 gap-12 items-start">
                {/* Фото та Кнопка Save */}
                <div className="relative aspect-square rounded-[2.5rem] overflow-hidden shadow-2xl group">
                    <Image
                        src={recipe.image_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352'}
                        alt={recipe.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <button
                        onClick={() => toggleSaveRecipe.mutate({ recipeId: recipe.id, isSaved })}
                        className="absolute top-6 left-6 p-3 rounded-full bg-white/90 backdrop-blur shadow-xl hover:bg-white transition-all active:scale-90"
                    >
                        <Heart className={cn("w-6 h-6 transition-colors", isSaved ? "fill-red-500 text-red-500" : "text-slate-400")} />
                    </button>
                </div>

                {/* Основна інфо */}
                <div className="flex flex-col">
                    <div className="flex items-center gap-3 mb-4">
                        <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50 px-4 py-1">
                            {recipe.category}
                        </Badge>
                        <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="fill-yellow-500 w-4 h-4" />
                            <span className="font-bold text-black">
                                {recipe.reviews?.length
                                    ? (recipe.reviews.reduce((acc, r) => acc + r.score, 0) / recipe.reviews.length).toFixed(1)
                                    : "0.0"}
                            </span>
                        </div>
                    </div>

                    <h1 className="text-5xl font-black mb-6 tracking-tight leading-tight">{recipe.name}</h1>
                    <p className="text-lg text-muted-foreground mb-8">
                        {recipe.description}
                    </p>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-100 mb-8">
                        <div className="text-center">
                            <Clock className="w-5 h-5 text-orange-500 mx-auto mb-2" />
                            <p className="text-xs uppercase text-muted-foreground font-bold">Time</p>
                            <p className="font-black">{recipe.prep_time + recipe.cook_time} min</p>
                        </div>
                        <div className="text-center border-x">
                            <ChefHat className="w-5 h-5 text-orange-500 mx-auto mb-2" />
                            <p className="text-xs uppercase text-muted-foreground font-bold">Level</p>
                            <p className="font-black capitalize">{recipe.difficulty}</p>
                        </div>
                        <div className="text-center">
                            <Users className="w-5 h-5 text-orange-500 mx-auto mb-2" />
                            <p className="text-xs uppercase text-muted-foreground font-bold">Servings</p>
                            <p className="font-black">{recipe.servings}</p>
                        </div>
                    </div>

                    {recipe.nutrition && (
                        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
                            {[
                                { label: 'Calories', val: recipe.nutrition.calories, unit: 'kcal', icon: Flame, color: 'bg-orange-100 text-orange-600' },
                                { label: 'Protein', val: recipe.nutrition.protein, unit: 'g', icon: Dna, color: 'bg-blue-100 text-blue-600' },
                                { label: 'Fat', val: recipe.nutrition.fat, unit: 'g', icon: Droplets, color: 'bg-yellow-100 text-yellow-600' },
                                { label: 'Carbs', val: recipe.nutrition.carbs, unit: 'g', icon: Wheat, color: 'bg-green-100 text-green-600' },
                            ].map((item, i) => (
                                <div key={i} className="flex-1 min-w-25 p-3 rounded-2xl border bg-white shadow-sm flex flex-col items-center">
                                    <div className={cn("p-2 rounded-xl mb-2", item.color)}>
                                        <item.icon size={18} />
                                    </div>
                                    <span className="text-lg font-black">{item.val}{item.unit}</span>
                                    <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-tighter">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-16 mt-20">
                {/* Інгредієнти */}
                <div className="md:col-span-1">
                    <h3 className="text-2xl font-bold mb-8 flex items-center gap-3">
                        <Utensils className="w-6 h-6 text-orange-500" /> Ingredients
                    </h3>
                    <ul className="space-y-3">
                        {recipe.ingredients?.map((item, idx) => {
                            const subs = substitutesById.get(item.ingredient.id) || [];
                            return (
                                <li key={idx} className="flex justify-between items-center p-4 rounded-2xl bg-white border shadow-sm hover:border-orange-200 transition-colors">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">{item.ingredient.name}</span>
                                        {subs.length > 0 && (
                                            <SubstitutesPopover
                                                ingredientName={item.ingredient.name}
                                                substitutes={subs}
                                            />
                                        )}
                                    </div>
                                    <span className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-sm font-bold">
                                        {item.amount} {item.unit}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="md:col-span-2">
                    <h3 className="text-2xl font-bold mb-8">Preparation Steps</h3>
                    <div className="space-y-10">
                        {recipe.steps.map((step) => (
                            <div key={step.order} className="relative pl-12">
                                <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-black shadow-lg z-10">
                                    {step.order}
                                </div>
                                <div className="absolute left-4 top-8 w-[2px] h-[calc(100%+2.5rem)] bg-slate-100 last:hidden" />
                                <div className="space-y-2">
                                    <p className="text-xl leading-relaxed text-slate-700">{step.description}</p>
                                    {step.tip && (
                                        <p className="text-sm bg-blue-50 text-blue-700 p-3 rounded-xl border border-blue-100 italic">
                                            💡 <strong>Tip:</strong> {step.tip}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <Separator className="my-20" />

            <div className="max-w-3xl">
                <h2 className="text-3xl font-bold mb-10">Community Reviews</h2>

                {user && <ReviewForm recipeId={recipe.id} />}

                <div className="space-y-8 mt-10">
                    {recipe.reviews?.length ? (
                        recipe.reviews.map((review, i) => (
                            <div key={i} className="bg-slate-50 p-6 rounded-3xl space-y-3">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center text-xs font-bold">
                                            {review.user.name[0]}
                                        </div>
                                        <span className="font-bold">{review.user.name}</span>
                                    </div>
                                    <div className="flex gap-1">
                                        {[1, 2, 3, 4, 5].map(s => (
                                            <Star key={s} className={cn("w-3 h-3", s <= review.score ? "fill-yellow-500 text-yellow-500" : "text-slate-300")} />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-slate-600 italic">"{review.comment}"</p>
                                <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                                    {new Date(review.rated_at).toLocaleDateString()}
                                </p>
                            </div>
                        ))
                    ) : (
                        <p className="text-muted-foreground italic">No reviews yet. Be the first to rate!</p>
                    )}
                </div>
            </div>
        </div>
    );
}