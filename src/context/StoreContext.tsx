"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_PRODUCTS } from "@/data/catalog";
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
  addToCart: (product: Product, selectedColor?: string, cartons?: number) => void;
  updateCartons: (productId: string, selectedColor: string, cartons: number) => void;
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
  totalCartons: number;
  totalPairs: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "rk_shoes_poc_cart_v3";
const PRODUCTS_STORAGE_KEY = "rk_shoes_poc_products_v3";
const ORDERS_STORAGE_KEY = "rk_shoes_poc_orders_v3";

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
        cartons: 3,
        packSize: 12,
        totalPairs: 36,
      },
      {
        sku: "PRG-1018",
        name: "Paragon Classic Solea Daily Hawaii",
        brand: "Paragon",
        selectedColor: "Red / Black",
        cartons: 2,
        packSize: 24,
        totalPairs: 48,
      },
    ],
    totalCartons: 5,
    totalPairs: 84,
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
        cartons: 4,
        packSize: 12,
        totalPairs: 48,
      },
    ],
    totalCartons: 4,
    totalPairs: 48,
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
      // Ignore (e.g. if many large base64 images exceed quota)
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

  const addToCart = (
    product: Product,
    selectedColor?: string,
    cartons: number = 1
  ) => {
    const color = selectedColor || product.colors[0];
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id && item.selectedColor === color
      );
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          cartons: next[existingIndex].cartons + cartons,
        };
        return next;
      }
      return [...prev, { product, cartons, selectedColor: color }];
    });
    setIsCartOpen(true);
  };

  const updateCartons = (
    productId: string,
    selectedColor: string,
    cartons: number
  ) => {
    if (cartons <= 0) {
      removeFromCart(productId, selectedColor);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.selectedColor === selectedColor
          ? { ...item, cartons }
          : item
      )
    );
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
      cartons: item.cartons,
      packSize: item.product.packSize,
      totalPairs: item.cartons * item.product.packSize,
    }));

    const newOrder: Order = {
      id: `RK-${Math.floor(100000 + Math.random() * 900000)}`,
      shopName: shopName.trim() || "Regular Partner",
      email: email.trim() || "Not provided",
      phone: phone.trim() || "Not provided",
      city: city.trim() || "Not provided",
      notes: notes?.trim() || undefined,
      items: orderItems,
      totalCartons: orderItems.reduce((sum, i) => sum + i.cartons, 0),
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

  const { totalCartons, totalPairs } = useMemo(() => {
    return cart.reduce(
      (acc, item) => {
        acc.totalCartons += item.cartons;
        acc.totalPairs += item.cartons * item.product.packSize;
        return acc;
      },
      { totalCartons: 0, totalPairs: 0 }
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
        updateCartons,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        totalCartons,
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
