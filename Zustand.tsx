import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ShopOrder, ShopProduct, ShopReservation, ShopStoreState } from "../../types";
import { initialProducts } from "../../data/products";

type CartSelection = { size?: string; color?: string; quantity?: number };
type StoreState = ShopStoreState & {
  addProduct: (product: Partial<ShopProduct>) => ShopProduct;
  updateProduct: (id: string, updates: Partial<ShopProduct>) => void;
  deleteProduct: (id: string) => void;
  toggleFavorite: (id: string) => void;
  addToCart: (id: string, selection?: CartSelection) => void;
  setCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  reserveProduct: (id: string, selection?: CartSelection) => ShopReservation | null;
  cancelReservation: (id: string) => void;
  checkout: (customer: ShopOrder["customer"]) => ShopOrder | null;
};

const defaultSizes = ["S", "M", "L", "XL", "XXL"];
const defaultColors = [
  { name: "Black", hex: "#202020" },
  { name: "White", hex: "#f0eee9" },
  { name: "Navy", hex: "#26354b" },
];
const refreshedImageIds = new Set([
  "nawa-23", "shopco-1", "shopco-4", "shopco-6", "shopco-9", "shopco-13", "nawa-24", "nawa-25",
]);

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `product-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getCartItemId(productId: string, size = "", color = "") {
  return `${productId}::${size}::${color}`;
}

function getQuantity(value: unknown) {
  const quantity = Math.floor(Number(value));
  return Number.isFinite(quantity) ? Math.max(1, quantity) : 1;
}

function migrateStore(persistedState: any, version: number) {
  const savedState = persistedState || {};
  const savedProducts = Array.isArray(savedState.products) ? savedState.products : [];
  const existingProducts = version < 4
    ? savedProducts.filter((product: ShopProduct) => !/^shopco-\d+$/.test(String(product.id)))
    : savedProducts;
  const savedById = new Map<string, ShopProduct>(
    existingProducts.map((product: ShopProduct) => [String(product.id), product]),
  );
  const seedIds = new Set(initialProducts.map((product) => product.id));
  const products = initialProducts.map((product) => {
    const savedProduct = savedById.get(product.id);
    if (!savedProduct) return product;
    return {
      ...product,
      ...savedProduct,
      image: refreshedImageIds.has(product.id) ? product.image : savedProduct.image || product.image,
    };
  });

  return {
    ...savedState,
    products: [...products, ...existingProducts.filter((product: ShopProduct) => !seedIds.has(product.id))],
    cart: Array.isArray(savedState.cart) ? savedState.cart : [],
    favorites: Array.isArray(savedState.favorites) ? savedState.favorites : [],
    reservations: Array.isArray(savedState.reservations) ? savedState.reservations : [],
    orders: Array.isArray(savedState.orders) ? savedState.orders : [],
  };
}

export const useShopStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: initialProducts,
      cart: [],
      favorites: [],
      reservations: [],
      orders: [],

      addProduct: (product) => {
        const category = product.category || "T-shirts";
        const newProduct: ShopProduct = {
          ...product,
          id: createId(),
          name: product.name || "Untitled piece",
          category,
          collection: product.collection || "New Arrivals",
          style: product.style?.length ? product.style : ["Casual"],
          description: product.description || `${product.name || "This piece"} from the latest NAWA collection.`,
          price: Number.isFinite(Number(product.price)) ? Number(product.price) : 0,
          originalPrice: Number(product.originalPrice) > 0 ? Number(product.originalPrice) : null,
          rating: Number(product.rating) || 5,
          image: product.image || "",
          sizes: product.sizes?.length ? product.sizes : category === "Accessories" ? ["One size"] : defaultSizes,
          colors: product.colors?.length ? product.colors : defaultColors,
        };
        set((state) => ({ products: [newProduct, ...state.products] }));
        return newProduct;
      },

      updateProduct: (id, updates) => set((state) => ({
        products: state.products.map((product) => {
          if (product.id !== id) return product;
          const price = Number(updates.price);
          const originalPrice = updates.originalPrice == null
            ? null
            : Number(updates.originalPrice);
          return {
            ...product,
            ...updates,
            price: Number.isFinite(price) && price > 0 ? price : product.price,
            originalPrice: originalPrice != null && Number.isFinite(originalPrice) ? originalPrice : null,
            rating: Number(updates.rating) || product.rating || 5,
          };
        }),
      })),

      deleteProduct: (id) => set((state) => ({
        products: state.products.filter((product) => product.id !== id),
        cart: state.cart.filter((item) => item.productId !== id),
        favorites: state.favorites.filter((productId) => productId !== id),
        reservations: state.reservations.filter((reservation) => reservation.productId !== id),
      })),

      toggleFavorite: (id) => set((state) => ({
        favorites: state.favorites.includes(id)
          ? state.favorites.filter((productId) => productId !== id)
          : [...state.favorites, id],
      })),

      addToCart: (id, selection = {}) => {
        if (!get().products.some((product) => product.id === id)) return;
        const size = selection.size || "";
        const color = selection.color || "";
        const quantity = getQuantity(selection.quantity);
        const cartItemId = getCartItemId(id, size, color);

        set((state) => {
          const exists = state.cart.some((item) =>
            getCartItemId(item.productId, item.size, item.color) === cartItemId,
          );
          return {
            cart: exists
              ? state.cart.map((item) => getCartItemId(item.productId, item.size, item.color) === cartItemId
                  ? { ...item, cartItemId, quantity: item.quantity + quantity }
                  : item)
              : [...state.cart, { productId: id, cartItemId, size, color, quantity }],
          };
        });
      },

      setCartQuantity: (cartItemId, quantity) => set((state) => ({
        cart: state.cart.map((item) => getCartItemId(item.productId, item.size, item.color) === cartItemId
          ? { ...item, cartItemId, quantity: getQuantity(quantity) }
          : item),
      })),

      removeFromCart: (cartItemId) => set((state) => ({
        cart: state.cart.filter((item) => getCartItemId(item.productId, item.size, item.color) !== cartItemId),
      })),

      reserveProduct: (id, selection = {}) => {
        if (!get().products.some((product) => product.id === id)) return null;
        const reservation: ShopReservation = {
          id: createId(),
          productId: id,
          size: selection.size || "",
          color: selection.color || "",
          quantity: getQuantity(selection.quantity),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ reservations: [reservation, ...state.reservations] }));
        return reservation;
      },

      cancelReservation: (id) => set((state) => ({
        reservations: state.reservations.filter((reservation) => reservation.id !== id),
      })),

      checkout: (customer) => {
        const state = get();
        const items: ShopOrder["items"] = state.cart.flatMap((cartItem) => {
          const product = state.products.find((item) => item.id === cartItem.productId);
          return product
            ? [{ ...product, ...cartItem, cartItemId: getCartItemId(cartItem.productId, cartItem.size, cartItem.color) }]
            : [];
        });
        if (!items.length) return null;

        const order: ShopOrder = {
          id: `SC-${Date.now().toString(36).toUpperCase()}`,
          items,
          total: items.reduce((total, item) => total + item.price * item.quantity, 0),
          customer: { name: customer.name.trim(), address: customer.address.trim() },
          createdAt: new Date().toISOString(),
        };
        set((current) => ({ orders: [order, ...current.orders], cart: [] }));
        return order;
      },
    }),
    {
      name: "nawa-store-v1",
      version: 11,
      storage: createJSONStorage(() => localStorage),
      migrate: migrateStore,
      partialize: (state) => ({
        products: state.products,
        cart: state.cart,
        favorites: state.favorites,
        reservations: state.reservations,
        orders: state.orders,
      }),
    },
  ),
);
