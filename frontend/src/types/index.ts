export interface Recipe {
    id: string;
    name: string;
    description: string;
    category: string;
    difficulty: 'easy' | 'medium' | 'hard';
    prep_time: number;
    cook_time: number;
    servings: number;
    image_url?: string;
    created_at: string;
    steps: { order: number; description: string }[];
}