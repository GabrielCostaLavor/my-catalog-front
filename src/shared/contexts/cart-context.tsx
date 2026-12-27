import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { StoreProduct } from "@/templates/types";

/** Cópia do que o carrinho mostra, para não depender de buscar o produto de novo. */
export interface CartItem {
    id: string;
    slug: string;
    name: string;
    image: string;
    /** Linha de apoio: categoria ou marca. */
    subtitle: string;
    /** 0 = sob consulta. */
    price: number;
    quantity: number;
}

interface CartContextValue {
    items: CartItem[];
    totalItems: number;
    /** Soma dos produtos com preço. Os "sob consulta" ficam de fora. */
    totalPrice: number;
    add: (product: StoreProduct, quantity?: number) => void;
    /** Quantidade 0 remove. */
    setQuantity: (id: string, quantity: number) => void;
    remove: (id: string) => void;
    clear: () => void;
    /** Carrinho lateral, nos templates que têm. */
    isOpen: boolean;
    setOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readItems(storageKey: string | null): CartItem[] {
    if (!storageKey) return [];
    try {
        const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

/** `storageKey` null = não salva (pré-visualização). Use uma chave por empresa. */
export function CartProvider({ storageKey, children }: { storageKey: string | null; children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>(() => readItems(storageKey));
    const [isOpen, setOpen] = useState(false);

    useEffect(() => {
        if (!storageKey) return;
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(items));
        } catch {
            // Sem espaço ou bloqueado: o carrinho vale só nesta visita.
        }
    }, [items, storageKey]);

    const add = useCallback((product: StoreProduct, quantity = 1) => {
        setItems((current) => {
            const existing = current.find((item) => item.id === product.id);
            const item: CartItem = {
                id: product.id,
                slug: product.slug,
                name: product.name,
                image: product.image,
                subtitle: product.categories[0]?.name ?? product.brand ?? "",
                price: product.finalPrice,
                quantity: (existing?.quantity ?? 0) + quantity,
            };
            return existing
                ? current.map((other) => (other.id === item.id ? item : other))
                : [...current, item];
        });
    }, []);

    const setQuantity = useCallback((id: string, quantity: number) => {
        setItems((current) =>
            quantity < 1
                ? current.filter((item) => item.id !== id)
                : current.map((item) => (item.id === id ? { ...item, quantity } : item)),
        );
    }, []);

    const value = useMemo<CartContextValue>(
        () => ({
            items,
            totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
            totalPrice: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
            add,
            setQuantity,
            remove: (id) => setQuantity(id, 0),
            clear: () => setItems([]),
            isOpen,
            setOpen,
        }),
        [items, add, setQuantity, isOpen],
    );

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>.");
    return ctx;
}
