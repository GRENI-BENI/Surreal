'use client'
import {useAuthStore} from '@/store/useAuthStore';
import {useProfile} from '@/hooks/useProfile';
import {RecipeCard} from '@/components/RecipeCard';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Heart, ShieldAlert, User} from 'lucide-react';
import {AddAllergySearch} from "@/app/profile/AddAllergyDialog";

export default function ProfilePage() {
    const { user } = useAuthStore();
    const {
        allergies,
        allIngredients,
        addAllergy,
        savedRecipes,
        removeAllergy
    } = useProfile();

    if (!user) return <div className="p-20 text-center">Please login to view your profile.</div>;

    return (
        <div className="max-w-6xl mx-auto py-10 px-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                        <User size={40} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">{user.name}</h1>
                        <p className="text-muted-foreground">{user.email}</p>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-xl">
                                <ShieldAlert className="text-red-500" size={20} /> My Allergies
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2">
                                {allergies.data?.length ? (
                                    allergies.data.map((ing) => (
                                        <Badge key={ing.id} variant="destructive" className="px-3 py-1">
                                            {ing.name}
                                            <button
                                                onClick={() => removeAllergy.mutate(ing.id)}
                                                className="ml-2 hover:text-white/80"
                                            >✕</button>
                                        </Badge>
                                    ))
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">No allergies added yet.</p>
                                )}
                            </div>
                            <AddAllergySearch
                                ingredients={allIngredients.data || []}
                                existingIds={allergies.data?.map(a => a.id) || []}
                                onSelect={(id) => addAllergy.mutate(id)}
                            />
                            {addAllergy.isPending && <p className="text-xs text-muted-foreground mt-2">Adding...</p>}

                            <Button variant="outline" className="w-full mt-6 text-xs">
                                + Add Allergy
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="md:col-span-2">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <Heart className="text-orange-500 fill-orange-500" size={24} /> Saved Recipes
                    </h2>

                    {savedRecipes.isLoading ? (
                        <p>Loading your favorites...</p>
                    ) : savedRecipes.data?.length ? (
                        <div className="grid sm:grid-cols-2 gap-6">
                            {savedRecipes.data.map((recipe) => (
                                <RecipeCard key={recipe.id} recipe={recipe} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed">
                            <p className="text-muted-foreground">You haven&#39;t saved any recipes yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}