/** Endereços da vitrine, iguais em todos os templates. */
export const storeRoutes = {
    home: "/",
    products: "/produtos",
    /** Listagem já filtrada. */
    productsBy: (filter: { category?: string; brand?: string; search?: string }) =>
        `/produtos?${new URLSearchParams(filter)}`,
    product: (slug: string) => `/produtos/${slug}`,
    cart: "/carrinho",
    about: "/aboutus",
};
