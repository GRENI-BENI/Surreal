import { db } from '../db/surreal';
import { Recipe } from '../models/types';

export class RecipeService {
    public async getAllRecipes(): Promise<Recipe[]> {
        const result = await db.query<Recipe[][]>('SELECT * FROM recipe ORDER BY created_at DESC');
        return result[0] || [];
    }

    public async searchByIngredients(ingredientNames: string[]): Promise<Recipe[]> {
        if (!ingredientNames || ingredientNames.length === 0) {
            return this.getAllRecipes();
        }

        const terms = ingredientNames
            .map((t) => t.trim().toLowerCase())
            .filter((t) => t.length > 0);
        if (terms.length === 0) {
            return this.getAllRecipes();
        }

        // A recipe matches if, for any search term, its name OR any ingredient
        // name contains that term (case-insensitive substring).
        // The graph projection (->contains->ingredient.name) is bound to a
        // local variable so .any() resolves on the array, not per-element.
        const query = `
            SELECT id, name, difficulty, prep_time + cook_time AS total_time, category, image_url,
                   ->contains->ingredient.name AS ingredients
            FROM recipe
            WHERE $terms.any(|$q|
                string::lowercase(name).contains($q)
                OR array::any(->contains->ingredient.name, |$n| string::lowercase($n).contains($q))
            )
        `;
        const result = await db.query<Recipe[][]>(query, { terms });
        return result[0] || [];
    }
    
    public async searchWithoutAllergens(userId: string): Promise<Recipe[]> {
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        const query = `
            SELECT id, name, difficulty, prep_time + cook_time AS total_time, category, image_url
            FROM recipe
            WHERE !(->contains->ingredient ANYINSIDE (
                SELECT VALUE ->allergic_to->ingredient FROM ONLY user:⟨${uId}⟩
            ))
        `;
        const result = await db.query<Recipe[][]>(query);
        return result[0] || [];
    }

    public async getRecommendations(recipeId: string): Promise<any[]> {
        const rId = recipeId.includes(':') ? recipeId.split(':')[1] : recipeId;
        const query = `
            SELECT <-saved<-user->saved->recipe.name AS also_saved,
                   count() AS popularity
            FROM recipe:⟨${rId}⟩
            WHERE <-saved<-user->saved->recipe != recipe:⟨${rId}⟩
            GROUP BY also_saved
            ORDER BY popularity DESC LIMIT 10;
        `;
        const result = await db.query<any[][]>(query);
        return result[0] || [];
    }

    public async getRecipeById(recipeId: string): Promise<Recipe | null> {
        const rId = recipeId.includes(':') ? recipeId.split(':')[1] : recipeId;
        const query = `
            SELECT *,
                   ->contains.* AS contains_edges,
                   ->contains->ingredient.* AS ingredient_docs,
                   <-rated<-user.{id, name} AS rated_users,
                   <-rated.* AS rated_edges
            FROM recipe:⟨${rId}⟩;
        `;
        const result = await db.query<any[][]>(query);
        const recipeData = result[0]?.[0];
        
        if (!recipeData) return null;

        const ingredients = recipeData.contains_edges?.map((edge: any, index: number) => ({
            ingredient: recipeData.ingredient_docs[index],
            amount: edge.amount,
            unit: edge.unit
        }));

        const reviews = recipeData.rated_edges?.map((edge: any, index: number) => ({
            user: recipeData.rated_users[index],
            score: edge.score,
            comment: edge.comment,
            rated_at: edge.rated_at
        }));

        return {
            ...recipeData,
            ingredients,
            reviews
        } as Recipe;
    }

    public async saveRecipe(userId: string, recipeId: string): Promise<void> {
        const rId = recipeId.includes(':') ? recipeId.split(':')[1] : recipeId;
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        await db.query(`RELATE user:⟨${uId}⟩->saved->recipe:⟨${rId}⟩`);
    }

    public async removeSavedRecipe(userId: string, recipeId: string): Promise<void> {
        const rId = recipeId.includes(':') ? recipeId.split(':')[1] : recipeId;
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        await db.query(`DELETE saved WHERE in = user:⟨${uId}⟩ AND out = recipe:⟨${rId}⟩`);
    }

    public async rateRecipe(userId: string, recipeId: string, score: number, comment?: string): Promise<void> {
        const rId = recipeId.includes(':') ? recipeId.split(':')[1] : recipeId;
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        await db.query(`
            RELATE user:⟨${uId}⟩->rated->recipe:⟨${rId}⟩
            SET score = $score, comment = $comment
        `, { score, comment });
    }
}
