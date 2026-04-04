import {Recipe} from '@/types';
import {Card, CardContent, CardFooter, CardHeader, CardTitle} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {ChefHat, Clock, Users} from 'lucide-react';
import Image from 'next/image';

export function RecipeCard({ recipe }: { recipe: Recipe }) {
    return (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
            <div className="relative aspect-video bg-muted">
                <Image
                    src={recipe.image_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?q=80&w=800'}
                    alt={recipe.name}
                    fill
                    className="object-cover"
                />
                <Badge className="absolute top-2 right-2 bg-white/80 text-black hover:bg-white">
                    {recipe.category}
                </Badge>
            </div>
            <CardHeader className="p-4">
                <CardTitle className="line-clamp-1">{recipe.name}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm text-muted-foreground line-clamp-2">
                {recipe.description}
            </CardContent>
            <CardFooter className="p-4 pt-0 flex justify-between text-xs font-medium">
                <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{recipe.prep_time + recipe.cook_time} хв</span>
                </div>
                <div className="flex items-center gap-1">
                    <ChefHat className="w-3 h-3" />
                    <span className="capitalize">{recipe.difficulty}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{recipe.servings} порц.</span>
                </div>
            </CardFooter>
        </Card>
    );
}