import {Recipe} from '@/types';
import {Card, CardContent, CardFooter, CardHeader, CardTitle} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {ChefHat, Clock, Heart, Users} from 'lucide-react';
import Image from 'next/image';
import Link from "next/link";
import {useAuthStore} from "@/store/useAuthStore";
import {useProfile} from "@/hooks/useProfile";
import {cn} from "@/lib/utils";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
    const { user } = useAuthStore();
    const { savedRecipes, toggleSaveRecipe } = useProfile();

    const isSaved = savedRecipes.data?.some((r) => r.id === recipe.id) || false;

    const handleToggleSave = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            alert("Please login to save recipes!");
            return;
        }
        toggleSaveRecipe.mutate({ recipeId: recipe.id, isSaved });
    };

    return (
        <Link href={`/recipes/${recipe.id}`}>
            <Card className="group h-full overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col relative">

                {/* Image Container */}
                <div className="relative aspect-video bg-muted overflow-hidden">
                    <Image
                        src={recipe.image_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352'}
                        alt={recipe.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* КНОПКА СЕРДЕЧКА */}
                    <button
                        onClick={handleToggleSave}
                        disabled={toggleSaveRecipe.isPending}
                        className="absolute top-2 left-2 z-20 p-2 rounded-full bg-white/80 hover:bg-white shadow-sm transition-all active:scale-90"
                    >
                        <Heart
                            size={18}
                            className={cn(
                                "transition-colors",
                                isSaved ? "fill-red-500 text-red-500" : "text-slate-500 hover:text-red-400"
                            )}
                        />
                    </button>

                    <Badge className="absolute top-2 right-2 bg-white/90 text-black hover:bg-white shadow-sm">
                        {recipe.category}
                    </Badge>
                </div>

                {/* Content Section */}
                <CardHeader className="p-4 pb-2">
                    <CardTitle className="line-clamp-1 text-lg font-bold group-hover:text-orange-500 transition-colors">
                        {recipe.name}
                    </CardTitle>
                </CardHeader>

                <CardContent className="px-4 pb-2 text-sm text-muted-foreground line-clamp-2 flex-grow">
                    {recipe.description}
                </CardContent>

                {/* Info Row */}
                <CardFooter className="p-4 mt-auto border-t flex justify-between text-[11px] font-bold uppercase tracking-wider text-muted-foreground bg-slate-50/50">
                    <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-orange-500" />
                        <span>{recipe.prep_time + recipe.cook_time} mins</span>
                    </div>
                    <div className="flex items-center gap-1.5 border-x px-3">
                        <ChefHat className="w-3.5 h-3.5 text-orange-500" />
                        <span>{recipe.difficulty}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-orange-500" />
                        <span>{recipe.servings} serv.</span>
                    </div>
                </CardFooter>
            </Card>
        </Link>
    );
}