export type UserRole = 'CUSTOMER' | 'ADMIN' | 'KITCHEN' | 'SERVER';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
  active?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  available: boolean;
}

export interface CafeTable {
  id: string;
  tableNumber: string;
  capacity: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  itemNameSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'PLACED' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'SERVED' | 'CANCELLED';

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName?: string;
  tableId?: string;
  tableNumber?: string;
  assignedServerId?: string;
  assignedServerName?: string;
  orderType: 'DINE_IN' | 'TAKEAWAY';
  orderStatus: OrderStatus;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  specialInstructions?: string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  paymentMethod: 'CASH' | 'CARD' | 'ONLINE';
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SalesAnalytics {
  totalRevenue: number;
  totalOrdersCount: number;
  pendingOrders: number;
  paidOrdersCount: number;
}
