import { db } from '../db/surreal';

export class UserService {
    public async addAllergy(userId: string, ingredientId: string): Promise<void> {
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        const iId = ingredientId.includes(':') ? ingredientId.split(':')[1] : ingredientId;
        await db.query(`RELATE user:⟨${uId}⟩->allergic_to->ingredient:⟨${iId}⟩`);
    }

    public async removeAllergy(userId: string, ingredientId: string): Promise<void> {
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        const iId = ingredientId.includes(':') ? ingredientId.split(':')[1] : ingredientId;
        await db.query(`DELETE allergic_to WHERE in = user:⟨${uId}⟩ AND out = ingredient:⟨${iId}⟩`);
    }

    public async getAllergies(userId: string): Promise<any[]> {
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        const query = `SELECT ->allergic_to->ingredient.* AS allergens FROM user:⟨${uId}⟩`;
        const result = await db.query<any[][]>(query);
        return result[0]?.[0]?.allergens || [];
    }

    public async getSavedRecipes(userId: string): Promise<any[]> {
        const uId = userId.includes(':') ? userId.split(':')[1] : userId;
        const query = `SELECT ->saved->recipe.* AS saved_recipes FROM user:⟨${uId}⟩`;
        const result = await db.query<any[][]>(query);
        return result[0]?.[0]?.saved_recipes || [];
    }
}
