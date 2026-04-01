export interface User {
    id: string;
    email: string;
    name: string;
    created_at: string;
    // password_hash intentionally omitted from public user info
}

export interface RecipeStep {
    order: number;
    description: string;
    tip?: string;
}

export interface Nutrition {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
}

export interface Recipe {
    id: string;
    name: string;
    description: string;
    category: string;
    difficulty: string;
    prep_time: number;
    cook_time: number;
    servings: number;
    image_url?: string;
    created_at: string;
    steps: RecipeStep[];
    nutrition?: Nutrition;
    extra?: any;
    // Expanded fields
    ingredients?: Array<{ ingredient: Ingredient, amount: number, unit: string }>;
    reviews?: Array<{ user: User, score: number, comment?: string, rated_at: string }>;
}

export interface Ingredient {
    id: string;
    name: string;
    category: string;
    image_url?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}
