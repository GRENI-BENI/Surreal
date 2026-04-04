import {useState} from "react";
import {ChevronsUpDown} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem,} from "@/components/ui/command";
import {Popover, PopoverContent, PopoverTrigger,} from "@/components/ui/popover";
import {Ingredient} from "@/types";

export function AddAllergySearch({
                                     ingredients,
                                     onSelect,
                                     existingIds
                                 }: {
    ingredients: Ingredient[],
    onSelect: (id: string) => void,
    existingIds: string[]
}) {
    const [open, setOpen] = useState(false);
    const available = ingredients.filter(ing => !existingIds.includes(ing.id));

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between mt-4"
                >
                    Add new allergy...
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-75 p-0">
                <Command>
                    <CommandInput placeholder="Search ingredient..." />
                    <CommandEmpty>No ingredient found.</CommandEmpty>
                    <CommandGroup className="max-h-60 overflow-y-auto">
                        {available.map((ing) => (
                            <CommandItem
                                key={ing.id}
                                value={ing.name}
                                onSelect={() => {
                                    onSelect(ing.id);
                                    setOpen(false);
                                }}
                            >
                                {ing.name}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </Command>
            </PopoverContent>
        </Popover>
    );
}