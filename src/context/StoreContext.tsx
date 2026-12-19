"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_PRODUCTS } from "@/data/catalog";
import { sumSizeQuantities } from "@/lib/sizes";
import {
  CartItem,
  Order,
  OrderStatus,
  Product,
  StockStatus,
} from "@/types/catalog";

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  updateProductStatus: (productId: string, status: StockStatus) => void;
  addProduct: (product: Omit<Product, "id">) => Product;
  bulkAddProducts: (newProducts: Omit<Product, "id">[]) => number;
  addToCart: (
    product: Product,
    selectedColor: string,
    sizeQuantities: Record<string, number>
  ) => void;
  addMultiColorToCart: (
    product: Product,
    colorSizeMap: Record<string, Record<string, number>>
  ) => void;
  removeFromCart: (productId: string, selectedColor: string) => void;
  clearCart: () => void;
  placeOrder: (details: {
    shopName: string;
    email: string;
    phone: string;
    city: string;
    notes?: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  totalItemsCount: number;
  totalPairs: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "rk_shoes_poc_cart_v4";
const PRODUCTS_STORAGE_KEY = "rk_shoes_poc_products_v3";
const ORDERS_STORAGE_KEY = "rk_shoes_poc_orders_v4";

const SAMPLE_ORDERS: Order[] = [
  {
    id: "RK-842910",
    shopName: "Sri Murugan Footwear",
    email: "orders@srimuruganfootwear.in",
    phone: "+91 98422 11223",
    city: "Madurai",
    items: [
      {
        sku: "WLK-4102",
        name: "Walkaroo Pro-Grip Velcro Sport Sandal",
        brand: "Walkaroo",
        selectedColor: "Black / Crimson",
        sizeQuantities: { "6": 2, "7": 4, "8": 6, "9": 4, "10": 2 },
        totalPairs: 18,
      },
      {
        sku: "PRG-1018",
        name: "Paragon Classic Solea Daily Hawaii",
        brand: "Paragon",
        selectedColor: "Red / Black",
        sizeQuantities: { "7": 5, "8": 10, "9": 5 },
        totalPairs: 20,
      },
    ],
    totalPairs: 38,
    status: "PENDING",
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: "RK-842875",
    shopName: "Lakshmi Agencies",
    email: "lakshmi.agencies@gmail.com",
    phone: "+91 94431 77889",
    city: "Coimbatore",
    items: [
      {
        sku: "VKC-8814",
        name: "VKC Pride Ultra-Light EVA Comfort Clog",
        brand: "VKC",
        selectedColor: "Pure White / Red",
        sizeQuantities: { "6": 3, "8": 6, "9": 3 },
        totalPairs: 12,
      },
    ],
    totalPairs: 12,
    status: "PACKED",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(SAMPLE_ORDERS);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }

      const savedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (savedProducts) {
        const parsed: Product[] = JSON.parse(savedProducts);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
        }
      }

      const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (savedOrders) {
        setOrders(JSON.parse(savedOrders));
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore
    }
  }, [products, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders, hydrated]);

  const updateProductStatus = (productId: string, status: StockStatus) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, status } : p))
    );
  };

  const addProduct = (productData: Omit<Product, "id">): Product => {
    const newProduct: Product = {
      ...productData,
      id: `sku-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  };

  const bulkAddProducts = (newProducts: Omit<Product, "id">[]): number => {
    const stamped: Product[] = newProducts.map((p, idx) => ({
      ...p,
      id: `bulk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
    }));
    setProducts((prev) => [...stamped, ...prev]);
    return stamped.length;
  };

  const mergeColorIntoCart = (
    prev: CartItem[],
    product: Product,
    selectedColor: string,
    sizeQuantities: Record<string, number>
  ): CartItem[] => {
    const cleanQuantities: Record<string, number> = {};
    Object.entries(sizeQuantities).forEach(([sz, qty]) => {
      if (qty > 0) cleanQuantities[sz] = qty;
    });
    if (Object.keys(cleanQuantities).length === 0) return prev;

    const color = selectedColor || product.colors[0];
    const existingIndex = prev.findIndex(
      (item) =>
        item.product.id === product.id && item.selectedColor === color
    );
    if (existingIndex > -1) {
      const next = [...prev];
      const merged: Record<string, number> = {
        ...next[existingIndex].sizeQuantities,
      };
      Object.entries(cleanQuantities).forEach(([sz, qty]) => {
        merged[sz] = (merged[sz] || 0) + qty;
      });
      next[existingIndex] = {
        ...next[existingIndex],
        sizeQuantities: merged,
      };
      return next;
    }
    return [
      ...prev,
      { product, selectedColor: color, sizeQuantities: cleanQuantities },
    ];
  };

  const addToCart = (
    product: Product,
    selectedColor: string,
    sizeQuantities: Record<string, number>
  ) => {
    setCart((prev) =>
      mergeColorIntoCart(prev, product, selectedColor, sizeQuantities)
    );
  };

  const addMultiColorToCart = (
    product: Product,
    colorSizeMap: Record<string, Record<string, number>>
  ) => {
    setCart((prev) => {
      let next = prev;
      Object.entries(colorSizeMap).forEach(([color, sizeQuantities]) => {
        next = mergeColorIntoCart(next, product, color, sizeQuantities);
      });
      return next;
    });
  };

  const removeFromCart = (productId: string, selectedColor: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && item.selectedColor === selectedColor)
      )
    );
  };

  const clearCart = () => setCart([]);

  const placeOrder = ({
    shopName,
    email,
    phone,
    city,
    notes,
  }: {
    shopName: string;
    email: string;
    phone: string;
    city: string;
    notes?: string;
  }): Order => {
    const orderItems = cart.map((item) => ({
      sku: item.product.sku,
      name: item.product.name,
      brand: item.product.brand,
      selectedColor: item.selectedColor,
      sizeQuantities: item.sizeQuantities,
      totalPairs: sumSizeQuantities(item.sizeQuantities),
    }));

    const newOrder: Order = {
      id: `RK-${Math.floor(100000 + Math.random() * 900000)}`,
      shopName: shopName.trim() || "Regular Partner",
      email: email.trim() || "Not provided",
      phone: phone.trim() || "Not provided",
      city: city.trim() || "Not provided",
      notes: notes?.trim() || undefined,
      items: orderItems,
      totalPairs: orderItems.reduce((sum, i) => sum + i.totalPairs, 0),
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const { totalItemsCount, totalPairs } = useMemo(() => {
    return cart.reduce(
      (acc, item) => {
        acc.totalItemsCount += 1;
        acc.totalPairs += sumSizeQuantities(item.sizeQuantities);
        return acc;
      },
      { totalItemsCount: 0, totalPairs: 0 }
    );
  }, [cart]);

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        orders,
        isCartOpen,
        setIsCartOpen,
        updateProductStatus,
        addProduct,
        bulkAddProducts,
        addToCart,
        addMultiColorToCart,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        totalItemsCount,
        totalPairs,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
