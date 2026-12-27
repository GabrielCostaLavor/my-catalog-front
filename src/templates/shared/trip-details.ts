import { CalendarDays, Info, MapPin, Users, type LucideIcon } from "lucide-react";
import type { StoreProduct } from "../types";

const ICONS: [RegExp, LucideIcon][] = [
  [/destino|local|cidade|pa[ií]s/i, MapPin],
  [/dura|dias|data|per[ií]odo|sa[ií]da/i, CalendarDays],
  [/vaga|pessoa|h[oó]spede|grupo/i, Users],
];

/**
 * Características do pacote com um ícone pelo nome. Cadastre, por exemplo,
 * "Destino", "Duração" e "Vagas".
 */
export const tripDetails = (product: StoreProduct) =>
  product.characteristics.map(({ id, name, value }) => ({
    id,
    name,
    value,
    icon: ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? Info,
  }));
