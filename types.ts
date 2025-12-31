
export enum UserRole {
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER',
  KITCHEN = 'KITCHEN',
  CUSTOMER = 'CUSTOMER'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PREPARING = 'PREPARING',
  READY = 'READY',
  COMPLETED = 'COMPLETED'
}

export enum OrderSource {
  CUSTOMER_QR = 'CUSTOMER_QR',
  CASHIER = 'CASHIER'
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  isAvailable: boolean;
  image?: string;
  isCustomizable?: boolean;
}

export interface OrderItemCustomization {
  type: string;
  choice: string;
  price: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  customizations?: OrderItemCustomization[];
}

export interface Order {
  id: string;
  tableNumber?: string;
  source: OrderSource;
  status: OrderStatus;
  items: OrderItem[];
  totalPrice: number;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
