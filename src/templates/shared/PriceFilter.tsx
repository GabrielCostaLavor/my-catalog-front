import { useEffect, useState } from "react";
import { Slider } from "@/components/ui/slider";
import type { ProductFilters } from "../types";

interface PriceFilterProps {
  range: [number, number];
  max: number;
  onChange: (changes: Partial<ProductFilters>) => void;
}

const formatValue = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/** Só busca quando o cliente solta o controle. */
const PriceFilter = ({ range: [min, max], max: limit, onChange }: PriceFilterProps) => {
  const [draft, setDraft] = useState<[number, number]>([min, max]);
  const ceiling = Math.max(1, Math.ceil(limit));

  useEffect(() => setDraft([min, max]), [min, max]);

  return (
    <div>
      <Slider
        min={0}
        max={ceiling}
        step={Math.max(1, Math.round(ceiling / 100))}
        value={draft}
        onValueChange={([from, to]) => setDraft([from, to])}
        onValueCommit={([from, to]) => onChange({ priceRange: [from, to] })}
        aria-label="Faixa de preço"
      />
      <div className="mt-3 flex justify-between text-sm text-muted-foreground">
        <span>{formatValue(draft[0])}</span>
        <span>{formatValue(draft[1])}</span>
      </div>
    </div>
  );
};

export default PriceFilter;
