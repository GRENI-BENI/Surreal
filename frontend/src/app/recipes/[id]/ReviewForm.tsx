'use client'
import React, {useState} from 'react';
import {useRateRecipe} from '@/hooks/useRateRecipe';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {Star} from 'lucide-react';
import {cn} from '@/lib/utils';

export function ReviewForm({ recipeId }: { recipeId: string }) {
    const [score, setScore] = useState(0);
    const [comment, setComment] = useState('');
    const { mutate, isPending, isSuccess } = useRateRecipe(recipeId);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (score === 0) return alert("Please select a rating!");

        mutate({ score, comment });
        // Очищуємо форму після відправки
        setScore(0);
        setComment('');
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-slate-50 rounded-2xl">
            <h3 className="font-bold text-lg">Leave a Review</h3>

            {/* Вибір зірочок */}
            <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => setScore(star)}
                        className="hover:scale-110 transition-transform"
                    >
                        <Star
                            size={28}
                            className={cn(
                                "transition-colors",
                                star <= score ? "fill-yellow-400 text-yellow-400" : "text-slate-300"
                            )}
                        />
                    </button>
                ))}
            </div>

            <Textarea
                placeholder="Share your thoughts about this recipe..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="bg-white"
            />

            <Button type="submit" disabled={isPending || score === 0}>
                {isPending ? "Submitting..." : isSuccess ? "Success!" : "Post Review"}
            </Button>

            {isSuccess && (
                <p className="text-sm text-green-600 animate-in fade-in slide-in-from-top-1">
                    Thank you! Your review has been added.
                </p>
            )}
        </form>
    );
}