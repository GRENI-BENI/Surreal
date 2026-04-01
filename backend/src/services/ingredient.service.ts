import { db } from '../db/surreal';
import { Ingredient } from '../models/types';

export class IngredientService {
    public async getAllIngredients(): Promise<Ingredient[]> {
        const result = await db.query<Ingredient[][]>('SELECT * FROM ingredient ORDER BY name ASC');
        return result[0] || [];
    }

    public async getSubstitutes(ingredientId: string): Promise<any[]> {
        const iId = ingredientId.includes(':') ? ingredientId.split(':')[1] : ingredientId;
        const query = `
            SELECT ->substitute->ingredient.* AS substitutes,
                   ->substitute.note AS notes
            FROM ingredient:⟨${iId}⟩;
        `;
        const result = await db.query<any[][]>(query);
        
        const data = result[0]?.[0];
        if (!data) return [];

        return data.substitutes?.map((sub: any, idx: number) => ({
            ingredient: sub,
            note: data.notes[idx]
        })) || [];
    }
}
