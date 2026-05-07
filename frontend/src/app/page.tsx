'use client'
import {useRecipes} from '@/hooks/useRecipes';
import {RecipeCard} from '@/components/RecipeCard';
import {useState} from "react";
import {Label} from '@/components/ui/label';
import {Switch} from '@/components/ui/switch';
import {Input} from '@/components/ui/input';
import {useAuthStore} from "@/store/useAuthStore";
import {Search, ShieldCheck} from "lucide-react";


export default function HomePage() {
    const { user } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [isSafeMode, setIsSafeMode] = useState(false);

    const { data: recipes, isLoading } = useRecipes({
        isSafe: isSafeMode,
        ingredients: searchQuery ? [searchQuery] : []
    });

    return (
        <main className="max-w-7xl mx-auto py-10 px-4">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
                <div>
                    <h1 className="text-4xl font-black mb-2">Discover Recipes</h1>
                    <p className="text-muted-foreground">Find the best meals tailored for you.</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-center w-full md:w-auto">
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <Input
                            placeholder="Search by name or ingredient..."
                            className="pl-10 rounded-full bg-slate-50"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {user && (
                        <div className="flex items-center space-x-2 bg-orange-50 border border-orange-100 p-2 px-4 rounded-full">
                            <ShieldCheck className={isSafeMode ? "text-orange-600" : "text-slate-400"} size={20} />
                            <Label htmlFor="safe-mode" className="text-xs font-bold uppercase cursor-pointer">
                                Allergy-Free
                            </Label>
                            <Switch
                                id="safe-mode"
                                checked={isSafeMode}
                                onCheckedChange={setIsSafeMode}
                            />
                        </div>
                    )}
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map(i => <div key={i} className="h-80 bg-slate-100 animate-pulse rounded-3xl" />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {recipes?.map(recipe => (
                        <RecipeCard key={recipe.id} recipe={recipe} />
                    ))}
                    {recipes?.length === 0 && (
                        <div className="col-span-full text-center py-20">
                            <p className="text-xl text-muted-foreground italic">No recipes found matching your criteria.</p>
                        </div>
                    )}
                </div>
            )}
        </main>
    );
}