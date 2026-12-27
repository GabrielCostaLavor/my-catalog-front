import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STORE_THEMES } from "@/templates";

interface Props {
    value: string;
    onChange: (theme: string) => void;
}

export function ThemePicker({ value, onChange }: Props) {
    return (
        <div role="radiogroup" aria-label="Tema da loja" className="grid gap-3 sm:grid-cols-2">
            {STORE_THEMES.map((theme) => {
                const selected = theme.value === value;
                return (
                    <button
                        key={theme.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChange(theme.value)}
                        className={cn(
                            "relative rounded-lg border p-4 pr-10 text-left transition-colors hover:border-primary",
                            selected && "border-primary bg-primary/5 ring-1 ring-primary",
                        )}
                    >
                        <span className="block font-medium">{theme.label}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">{theme.description}</span>
                        <span className="mt-2 block font-mono text-xs text-muted-foreground">{theme.value}</span>
                        {selected && <Check className="absolute right-3 top-4 h-4 w-4 text-primary" aria-hidden />}
                    </button>
                );
            })}
        </div>
    );
}
