'use client'
import {useParams, useRouter} from 'next/navigation';
import {useRecipe} from '@/hooks/useRecipe';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Separator} from '@/components/ui/separator';
import {ChefHat, ChevronLeft, Clock, Users, Utensils} from 'lucide-react';
import Image from 'next/image';

export default function RecipePage() {
    const { id } = useParams();
    const router = useRouter();
    const { data: recipe, isLoading, error } = useRecipe(id as string);

    if (isLoading) return <div className="p-20 text-center">Loading masterpiece...</div>;
    if (error || !recipe) return <div className="p-20 text-center">Recipe escaped from the kitchen (not found)</div>;

    return (
        <div className="max-w-5xl mx-auto py-10 px-4">
            <Button
                variant="ghost"
                className="mb-6 -ml-4 text-muted-foreground"
                onClick={() => router.back()}
            >
                <ChevronLeft className="w-4 h-4 mr-2" /> Back to recipes
            </Button>

            <div className="grid md:grid-cols-2 gap-10">
                <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl">
                    <Image
                        src={recipe.image_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352'}
                        alt={recipe.name}
                        fill
                        className="object-cover"
                    />
                </div>

                <div className="flex flex-col justify-center">
                    <Badge className="w-fit mb-4 text-md px-4 py-1">{recipe.category}</Badge>
                    <h1 className="text-5xl font-extrabold mb-6 tracking-tight">{recipe.name}</h1>
                    <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                        {recipe.description}
                    </p>

                    <div className="flex gap-8 p-6 rounded-2xl bg-orange-50/50 border border-orange-100">
                        <div className="flex flex-col items-center">
                            <Clock className="w-6 h-6 text-orange-500 mb-2" />
                            <span className="text-sm font-bold">{recipe.prep_time + recipe.cook_time} min</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <ChefHat className="w-6 h-6 text-orange-500 mb-2" />
                            <span className="text-sm font-bold capitalize">{recipe.difficulty}</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <Users className="w-6 h-6 text-orange-500 mb-2" />
                            <span className="text-sm font-bold">{recipe.servings} serv.</span>
                        </div>
                    </div>
                </div>
            </div>

            <Separator className="my-12" />

            <div className="grid md:grid-cols-3 gap-12">
                <div className="md:col-span-1">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <Utensils className="w-5 h-5" /> Ingredients
                    </h3>
                    <ul className="space-y-4">
                        <li className="flex justify-between p-3 rounded-lg bg-slate-50 border">
                            <span>Fresh products</span>
                            <span className="font-bold text-orange-600">To taste</span>
                        </li>
                    </ul>
                </div>
                <div className="md:col-span-2">
                    <h3 className="text-2xl font-bold mb-6">Preparation</h3>
                    <div className="space-y-8">
                        {recipe.steps.map((step) => (
                            <div key={step.order} className="flex gap-6">
                                <div className="flex-none w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-black shadow-lg">
                                    {step.order}
                                </div>
                                <div className="pt-1 text-lg leading-relaxed">
                                    {step.description}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}