'use client'
import {Replace} from 'lucide-react';
import {
    Popover,
    PopoverContent,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from '@/components/ui/popover';
import {useSubstitutes, type Substitute} from '@/hooks/useSubstitutes';

interface Props {
    ingredientName: string;
    substitutes: Substitute[];
    /**
     * When false, the popover does NOT render nested-substitute triggers
     * inside itself. Used to cap recursion at one level of nesting (the
     * substitute graph contains cycles, e.g. bacon ↔ mushrooms).
     */
    enableNesting?: boolean;
}

export function SubstitutesPopover({
    ingredientName,
    substitutes,
    enableNesting = true,
}: Props) {
    // Pre-fetch substitutes for each visible substitute so we can hide the
    // nested trigger when there is nothing deeper to show. Skipped entirely
    // when nesting is disabled.
    const nestedIds = enableNesting ? substitutes.map((s) => s.ingredient.id) : [];
    const {substitutesById} = useSubstitutes(nestedIds);

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={`Show substitutes for ${ingredientName}`}
                    className="p-1 rounded-full text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                >
                    <Replace className="w-4 h-4" />
                </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64">
                <PopoverHeader>
                    <PopoverTitle>Substitutes for {ingredientName}</PopoverTitle>
                </PopoverHeader>
                <ul className="space-y-2">
                    {substitutes.map((s) => {
                        const nested = enableNesting
                            ? substitutesById.get(s.ingredient.id) || []
                            : [];
                        return (
                            <li key={s.ingredient.id} className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold">{s.ingredient.name}</p>
                                    {nested.length > 0 && (
                                        <SubstitutesPopover
                                            ingredientName={s.ingredient.name}
                                            substitutes={nested}
                                            enableNesting={false}
                                        />
                                    )}
                                </div>
                                {s.note && (
                                    <p className="text-xs text-muted-foreground italic">
                                        {s.note}
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </PopoverContent>
        </Popover>
    );
}
