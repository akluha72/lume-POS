
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Product, Order, OrderStatus, OrderSource, OrderItem, User } from './types';
import { SEED_PRODUCTS, USERS } from './constants';

const STORAGE_KEY_PRODUCTS = 'brewpos_products';
const STORAGE_KEY_ORDERS = 'brewpos_orders';
const STORAGE_KEY_AUTH = 'brewpos_auth_user';

interface BrewStoreContextType {
  products: Product[];
  orders: Order[];
  currentUser: User | null;
  login: (email: string, pass: string) => User | null;
  logout: () => void;
  addOrder: (items: OrderItem[], source: OrderSource, tableNumber?: string) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateProduct: (updatedProduct: Product) => void;
  addProduct: (newProduct: Omit<Product, 'id'>) => void;
  deleteProduct: (id: string) => void;
}

const BrewStoreContext = createContext<BrewStoreContextType | undefined>(undefined);

// Fix: Use React.createElement instead of JSX in a .ts file to avoid parser errors where '<' is interpreted as a comparison operator.
export const BrewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Synchronous initialization from localStorage to prevent auth redirect race conditions
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    return saved ? JSON.parse(saved) : SEED_PRODUCTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_ORDERS);
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_AUTH);
    return saved ? JSON.parse(saved) : null;
  });

  // Persistence effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    }
  }, [currentUser]);

  const login = useCallback((email: string, pass: string): User | null => {
    const user = USERS.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
    if (user) {
      const { password, ...safeUser } = user;
      setCurrentUser(safeUser);
      return safeUser;
    }
    return null;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const addOrder = useCallback((items: OrderItem[], source: OrderSource, tableNumber?: string) => {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      source,
      status: OrderStatus.PENDING,
      items,
      totalPrice: total,
      createdAt: new Date().toISOString(),
      tableNumber,
    };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  }, []);

  const updateProduct = useCallback((updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  }, []);

  const addProduct = useCallback((newProduct: Omit<Product, 'id'>) => {
    const product: Product = { ...newProduct, id: Date.now().toString() };
    setProducts(prev => [...prev, product]);
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  // Fix: Return React.createElement to satisfy the expected return type of a functional component in a non-JSX context.
  return React.createElement(BrewStoreContext.Provider, {
    value: {
      products,
      orders,
      currentUser,
      login,
      logout,
      addOrder,
      updateOrderStatus,
      updateProduct,
      addProduct,
      deleteProduct
    }
  }, children);
};

export const useBrewStore = () => {
  const context = useContext(BrewStoreContext);
  if (context === undefined) {
    throw new Error('useBrewStore must be used within a BrewProvider');
  }
  return context;
};
