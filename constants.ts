
import { Product, User, UserRole } from './types';

export const SEED_PRODUCTS: Product[] = [
  { id: '1', name: 'Classic Butterscotch', price: 9.90, category: 'Pastry', isAvailable: true, image: '/classic_butterscotch.jpeg' },
  { id: '2', name: 'Choco Addiction', price: 12.00, category: 'Pastry', isAvailable: true, image: '/choco_addiction.jpeg' },
  { id: '3', name: 'Berries Symphony', price: 18.00, category: 'Pastry', isAvailable: true, image: '/berries_symphony.jpeg' },
  { id: '4', name: 'Biscoff Fantasy', price: 15.00 , category: 'Pastry', isAvailable: true, image: '/biscoff_fantasy.jpeg' },
  { id: '5', name: 'Red Sonata', price: 15.00, category: 'Pastry', isAvailable: true, image: '/red_sonata.jpeg' },
  { id: '6', name: 'Baby Pancake', price: 10.00, category: 'Pastry', isAvailable: true, image: '/baby_pancake.jpeg' },
  { id: '7', name: 'Banana Supreme', price: 12.00, category: 'Pastry', isAvailable: true, image: '/banana_supreme.jpeg' },
  { id: '8', name: 'Pancake Skewer', price: 10.00, category: 'Pastry', isAvailable: true, image: '/pancake_skewer.jpeg' },
  { id: '9', name: 'Ice Cream (2 Scope)', price: 10.00, category: 'Pastry', isAvailable: true, image: '/icecream.png' },
  { id: '6', name: 'Your Desire', price: 15.00, category: 'Custom', isAvailable: true, isCustomizable: true, image: '/your_desire.jpeg' },
];

export const USERS: (User & { password: string })[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@brewpos.com', password: 'password', role: UserRole.ADMIN },
  { id: 'u2', name: 'Sarah Cashier', email: 'cashier@brewpos.com', password: 'password', role: UserRole.CASHIER },
  { id: 'u3', name: 'Chef Mario', email: 'kitchen@brewpos.com', password: 'password', role: UserRole.KITCHEN },
];

export const CATEGORIES = ['Coffee', 'Tea', 'Pastry', 'Mains', 'Desserts', 'Custom'];

export const CUSTOMIZATION_OPTIONS = {
  iceCream: { price: 2.50, name: 'Ice Cream Scoop' },
  sauces: {
    price: 2.00,
    options: ['Butterscotch Syrup', 'Chocolate Syrup', 'Strawberry Syrup', 'Caramel Syrup', 'Honey']
  },
  toppings: {
    price: 2.00,
    options: ['Crushed Oreo', 'Crushed Biscoff', 'Mini Marshmallows', 'Strawberry/Blueberry/Banana', 'Whipped Cream', 'Butter Cubes']
  }
};

export const DUITNOW_QR_MOCK = 'https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg';
