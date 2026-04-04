export interface User {
    id: string;
    email: string;
    name: string;
    created_at?: string;
}

export interface Ingredient {
    id: string;
    name: string;
    category: string;
    image_url?: string;
}

export interface Nutrition {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
}

export interface RecipeStep {
    order: number;
    description: string;
    tip?: string;
}

export interface Review {
    rated_at: string;
    comment?: string;
    score: number;
    user: User;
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
    extra?: Record<string, any>;

    ingredients?: {
        unit: string;
        amount: number;
        ingredient: Ingredient;
    }[];

    reviews?: Review[]; // Нове поле
}

export type UserAllergy = Ingredient;

export interface AuthResponse {
    user: User;
    token: string;
}

export interface RateRecipeDto {
    score: number;
    comment?: string;
}