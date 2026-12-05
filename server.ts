import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: '*' }
});

app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'cafeflow_secret_jwt_key_2026';
const ADMIN_PASSWORD = process.env.ADMIN_LOGIN_PASSWORD || 'admin123';

// Database file for persistence
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'cafeflow.json');

interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  phone?: string;
  role: 'CUSTOMER' | 'ADMIN' | 'KITCHEN' | 'SERVER';
  active: boolean;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  available: boolean;
  createdAt: string;
}

interface CafeTable {
  id: string;
  tableNumber: string;
  capacity: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
  createdAt: string;
}

interface OrderItem {
  id: string;
  menuItemId: string;
  itemNameSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  lineTotal: number;
}

interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName?: string;
  tableId?: string;
  tableNumber?: string;
  assignedServerId?: string;
  assignedServerName?: string;
  orderType: 'DINE_IN' | 'TAKEAWAY';
  orderStatus: 'PLACED' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'SERVED' | 'CANCELLED';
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

interface DatabaseSchema {
  users: User[];
  categories: Category[];
  menuItems: MenuItem[];
  cafeTables: CafeTable[];
  orders: Order[];
}

// Initialize default data (empty business data as requested, plus admin user and default table/category if needed or empty)
function getInitialData(): DatabaseSchema {
  const adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);
  return {
    users: [
      {
        id: 'admin-1',
        fullName: 'Cafe Administrator',
        email: 'admin@cafeflow.com',
        passwordHash: adminHash,
        role: 'ADMIN',
        active: true,
        createdAt: new Date().toISOString()
      }
    ],
    categories: [],
    menuItems: [],
    cafeTables: [],
    orders: []
  };
}

function loadDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = getInitialData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const content = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Error reading DB, resetting:', err);
    const initial = getInitialData();
    saveDb(initial);
    return initial;
  }
}

function saveDb(data: DatabaseSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

let db = loadDb();

// Helper to authenticate JWT
function authenticateToken(req: any, res: Response, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

function requireRole(roles: string[]) {
  return (req: any, res: Response, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied: Insufficient privileges' });
    }
    next();
  };
}

// ================= AUTH ROUTES =================
app.post('/api/auth/register', (req: Request, res: Response) => {
  db = loadDb();
  const { fullName, email, password, phone } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'Full name, email and password are required' });
  }
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const newUser: User = {
    id: 'user-' + Date.now(),
    fullName,
    email: email.toLowerCase(),
    passwordHash,
    phone: phone || '',
    role: 'CUSTOMER',
    active: true,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  saveDb(db);

  const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role, fullName: newUser.fullName }, JWT_SECRET, { expiresIn: '24h' });
  res.status(201).json({
    token,
    user: { id: newUser.id, fullName: newUser.fullName, email: newUser.email, role: newUser.role, phone: newUser.phone }
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  db = loadDb();
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !user.active) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const valid = bcrypt.compareSync(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, fullName: user.fullName }, JWT_SECRET, { expiresIn: '24h' });
  res.json({
    token,
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, phone: user.phone }
  });
});

// Admin login using ONLY password (as requested)
app.post('/api/auth/admin/login', (req: Request, res: Response) => {
  db = loadDb();
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Admin password is required' });
  }

  let adminUser = db.users.find(u => u.role === 'ADMIN');
  if (!adminUser) {
    const adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);
    adminUser = {
      id: 'admin-1',
      fullName: 'Cafe Administrator',
      email: 'admin@cafeflow.com',
      passwordHash: adminHash,
      role: 'ADMIN',
      active: true,
      createdAt: new Date().toISOString()
    };
    db.users.push(adminUser);
    saveDb(db);
  }

  const valid = bcrypt.compareSync(password, adminUser.passwordHash) || password === ADMIN_PASSWORD;
  if (!valid) {
    return res.status(401).json({ error: 'Invalid admin password' });
  }

  const token = jwt.sign({ id: adminUser.id, email: adminUser.email, role: adminUser.role, fullName: adminUser.fullName }, JWT_SECRET, { expiresIn: '24h' });
  res.json({
    token,
    user: { id: adminUser.id, fullName: adminUser.fullName, email: adminUser.email, role: adminUser.role }
  });
});

// Staff login (Kitchen or Server)
app.post('/api/auth/staff/login', (req: Request, res: Response) => {
  db = loadDb();
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && (u.role === 'KITCHEN' || u.role === 'SERVER'));
  if (!user || !user.active) {
    return res.status(401).json({ error: 'Invalid staff credentials or inactive account' });
  }

  const valid = bcrypt.compareSync(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid staff credentials' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, fullName: user.fullName }, JWT_SECRET, { expiresIn: '24h' });
  res.json({
    token,
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role, phone: user.phone }
  });
});

app.get('/api/auth/me', authenticateToken, (req: any, res: Response) => {
  db = loadDb();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, fullName: user.fullName, email: user.email, role: user.role, phone: user.phone });
});

// ================= CATEGORY ROUTES =================
app.get('/api/categories', (req: Request, res: Response) => {
  db = loadDb();
  res.json(db.categories);
});

app.post('/api/admin/categories', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name is required' });

  const newCat: Category = {
    id: 'cat-' + Date.now(),
    name,
    description: description || '',
    active: true,
    createdAt: new Date().toISOString()
  };
  db.categories.push(newCat);
  saveDb(db);
  res.status(201).json(newCat);
});

app.put('/api/admin/categories/:id', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { id } = req.params;
  const { name, description, active } = req.body;
  const cat = db.categories.find(c => c.id === id);
  if (!cat) return res.status(404).json({ error: 'Category not found' });

  if (name !== undefined) cat.name = name;
  if (description !== undefined) cat.description = description;
  if (active !== undefined) cat.active = active;

  saveDb(db);
  res.json(cat);
});

app.delete('/api/admin/categories/:id', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { id } = req.params;
  const index = db.categories.findIndex(c => c.id === id);
  if (index === -1) return res.status(404).json({ error: 'Category not found' });

  db.categories.splice(index, 1);
  saveDb(db);
  res.json({ message: 'Category deleted successfully' });
});

// ================= MENU ROUTES =================
app.get('/api/menu', (req: Request, res: Response) => {
  db = loadDb();
  const { categoryId, search, available } = req.query;
  let items = db.menuItems;

  if (categoryId) {
    items = items.filter(i => i.categoryId === categoryId);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    items = items.filter(i => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
  }
  if (available === 'true') {
    items = items.filter(i => i.available);
  }
  res.json(items);
});

app.get('/api/menu/:id', (req: Request, res: Response) => {
  db = loadDb();
  const item = db.menuItems.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Menu item not found' });
  res.json(item);
});

app.post('/api/admin/menu', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { name, description, price, imageUrl, categoryId, available } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: 'Name and price are required' });
  }

  const newItem: MenuItem = {
    id: 'menu-' + Date.now(),
    name,
    description: description || '',
    price: Number(price),
    imageUrl: imageUrl || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600',
    categoryId: categoryId || 'general',
    available: available !== undefined ? available : true,
    createdAt: new Date().toISOString()
  };

  db.menuItems.push(newItem);
  saveDb(db);
  res.status(201).json(newItem);
});

app.put('/api/admin/menu/:id', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { id } = req.params;
  const { name, description, price, imageUrl, categoryId, available } = req.body;
  const item = db.menuItems.find(i => i.id === id);
  if (!item) return res.status(404).json({ error: 'Menu item not found' });

  if (name !== undefined) item.name = name;
  if (description !== undefined) item.description = description;
  if (price !== undefined) item.price = Number(price);
  if (imageUrl !== undefined) item.imageUrl = imageUrl;
  if (categoryId !== undefined) item.categoryId = categoryId;
  if (available !== undefined) item.available = available;

  saveDb(db);
  res.json(item);
});

app.delete('/api/admin/menu/:id', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { id } = req.params;
  const index = db.menuItems.findIndex(i => i.id === id);
  if (index === -1) return res.status(404).json({ error: 'Menu item not found' });

  db.menuItems.splice(index, 1);
  saveDb(db);
  res.json({ message: 'Menu item deleted successfully' });
});

// ================= TABLE ROUTES =================
app.get('/api/tables', (req: Request, res: Response) => {
  db = loadDb();
  res.json(db.cafeTables);
});

app.post('/api/admin/tables', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { tableNumber, capacity, status } = req.body;
  if (!tableNumber) return res.status(400).json({ error: 'Table number is required' });

  const newTable: CafeTable = {
    id: 'table-' + Date.now(),
    tableNumber,
    capacity: capacity ? Number(capacity) : 4,
    status: status || 'AVAILABLE',
    createdAt: new Date().toISOString()
  };

  db.cafeTables.push(newTable);
  saveDb(db);
  res.status(201).json(newTable);
});

app.put('/api/admin/tables/:id', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { id } = req.params;
  const { tableNumber, capacity, status } = req.body;
  const table = db.cafeTables.find(t => t.id === id);
  if (!table) return res.status(404).json({ error: 'Table not found' });

  if (tableNumber !== undefined) table.tableNumber = tableNumber;
  if (capacity !== undefined) table.capacity = Number(capacity);
  if (status !== undefined) table.status = status;

  saveDb(db);
  res.json(table);
});

app.delete('/api/admin/tables/:id', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { id } = req.params;
  const index = db.cafeTables.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: 'Table not found' });

  db.cafeTables.splice(index, 1);
  saveDb(db);
  res.json({ message: 'Table deleted successfully' });
});

// ================= STAFF ROUTES (ADMIN) =================
app.get('/api/admin/staff', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const staff = db.users.filter(u => u.role === 'KITCHEN' || u.role === 'SERVER');
  res.json(staff.map(s => ({ id: s.id, fullName: s.fullName, email: s.email, role: s.role, phone: s.phone, active: s.active, createdAt: s.createdAt })));
});

app.post('/api/admin/staff', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { fullName, email, password, role, phone } = req.body;
  if (!fullName || !email || !password || !role) {
    return res.status(400).json({ error: 'Full name, email, password and role are required' });
  }
  if (role !== 'KITCHEN' && role !== 'SERVER') {
    return res.status(400).json({ error: 'Role must be KITCHEN or SERVER' });
  }

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const passwordHash = bcrypt.hashSync(password, 10);
  const newStaff: User = {
    id: 'staff-' + Date.now(),
    fullName,
    email: email.toLowerCase(),
    passwordHash,
    phone: phone || '',
    role,
    active: true,
    createdAt: new Date().toISOString()
  };

  db.users.push(newStaff);
  saveDb(db);
  res.status(201).json({ id: newStaff.id, fullName: newStaff.fullName, email: newStaff.email, role: newStaff.role, phone: newStaff.phone, active: newStaff.active });
});

app.patch('/api/admin/staff/:id/status', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const { id } = req.params;
  const { active } = req.body;
  const staff = db.users.find(u => u.id === id);
  if (!staff) return res.status(404).json({ error: 'Staff member not found' });

  staff.active = active;
  saveDb(db);
  res.json({ message: 'Staff status updated successfully', active: staff.active });
});

// ================= ORDER ROUTES =================
app.post('/api/orders', authenticateToken, (req: any, res: Response) => {
  db = loadDb();
  const { items, orderType, tableId, specialInstructions, paymentMethod } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order items are required' });
  }
  if (!orderType || (orderType !== 'DINE_IN' && orderType !== 'TAKEAWAY')) {
    return res.status(400).json({ error: 'Valid order type (DINE_IN or TAKEAWAY) is required' });
  }

  let tableNumber = '';
  if (orderType === 'DINE_IN') {
    if (!tableId) return res.status(400).json({ error: 'Table ID is required for dine-in orders' });
    const table = db.cafeTables.find(t => t.id === tableId);
    if (!table) return res.status(404).json({ error: 'Table not found' });
    tableNumber = table.tableNumber;
    table.status = 'OCCUPIED';
  }

  let subtotal = 0;
  const orderItems: OrderItem[] = [];

  for (const cartItem of items) {
    const menuItem = db.menuItems.find(m => m.id === cartItem.menuItemId);
    if (!menuItem || !menuItem.available) {
      return res.status(400).json({ error: `Menu item ${cartItem.menuItemId} is not available` });
    }
    const lineTotal = menuItem.price * Number(cartItem.quantity);
    subtotal += lineTotal;
    orderItems.push({
      id: 'oi-' + Math.random().toString(36).substring(2, 9),
      menuItemId: menuItem.id,
      itemNameSnapshot: menuItem.name,
      unitPriceSnapshot: menuItem.price,
      quantity: Number(cartItem.quantity),
      lineTotal
    });
  }

  const taxAmount = Number((subtotal * 0.05).toFixed(2)); // 5% tax
  const totalAmount = Number((subtotal + taxAmount).toFixed(2));

  const customer = db.users.find(u => u.id === req.user.id);

  const newOrder: Order = {
    id: 'ord-' + Date.now(),
    orderNumber: 'CF-' + Math.floor(1000 + Math.random() * 9000),
    customerId: req.user.id,
    customerName: customer ? customer.fullName : 'Customer',
    tableId: tableId || undefined,
    tableNumber: tableNumber || undefined,
    orderType,
    orderStatus: 'PLACED',
    subtotal,
    taxAmount,
    totalAmount,
    specialInstructions: specialInstructions || '',
    paymentStatus: 'PENDING',
    paymentMethod: paymentMethod || 'CASH',
    items: orderItems,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.orders.unshift(newOrder);
  saveDb(db);

  // Emit WebSocket event to kitchen
  io.emit('order_placed', newOrder);

  res.status(201).json(newOrder);
});

app.get('/api/customer/orders', authenticateToken, (req: any, res: Response) => {
  db = loadDb();
  const customerOrders = db.orders.filter(o => o.customerId === req.user.id);
  res.json(customerOrders);
});

app.get('/api/orders/{id}', authenticateToken, (req: any, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (req.user.role === 'CUSTOMER' && order.customerId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json(order);
});

app.get('/api/orders/:id', authenticateToken, (req: any, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (req.user.role === 'CUSTOMER' && order.customerId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json(order);
});

// ================= ADMIN ORDERS & ANALYTICS =================
app.get('/api/admin/orders', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  res.json(db.orders);
});

app.get('/api/admin/analytics/sales', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const paidOrders = db.orders.filter(o => o.paymentStatus === 'PAID');
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalOrdersCount = db.orders.length;
  const pendingOrders = db.orders.filter(o => o.orderStatus !== 'SERVED' && o.orderStatus !== 'CANCELLED').length;

  res.json({
    totalRevenue,
    totalOrdersCount,
    pendingOrders,
    paidOrdersCount: paidOrders.length
  });
});

app.get('/api/admin/analytics/popular-items', authenticateToken, requireRole(['ADMIN']), (req: Request, res: Response) => {
  db = loadDb();
  const itemCounts: { [name: string]: number } = {};
  for (const ord of db.orders) {
    for (const item of ord.items) {
      itemCounts[item.itemNameSnapshot] = (itemCounts[item.itemNameSnapshot] || 0) + item.quantity;
    }
  }
  const popular = Object.keys(itemCounts).map(name => ({ name, count: itemCounts[name] }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  res.json(popular);
});

// ================= KITCHEN ROUTES =================
app.get('/api/kitchen/orders', authenticateToken, requireRole(['ADMIN', 'KITCHEN']), (req: Request, res: Response) => {
  db = loadDb();
  const kitchenOrders = db.orders.filter(o => ['PLACED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.orderStatus));
  res.json(kitchenOrders);
});

app.patch('/api/kitchen/orders/:id/accept', authenticateToken, requireRole(['ADMIN', 'KITCHEN']), (req: Request, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.orderStatus = 'ACCEPTED';
  order.updatedAt = new Date().toISOString();
  saveDb(db);
  io.emit('order_status_updated', order);
  res.json(order);
});

app.patch('/api/kitchen/orders/:id/preparing', authenticateToken, requireRole(['ADMIN', 'KITCHEN']), (req: Request, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.orderStatus = 'PREPARING';
  order.updatedAt = new Date().toISOString();
  saveDb(db);
  io.emit('order_status_updated', order);
  res.json(order);
});

app.patch('/api/kitchen/orders/:id/ready', authenticateToken, requireRole(['ADMIN', 'KITCHEN']), (req: Request, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.orderStatus = 'READY';
  order.updatedAt = new Date().toISOString();
  saveDb(db);
  io.emit('order_status_updated', order);
  io.emit('server_notification', { message: `Order #${order.orderNumber} is READY for delivery!`, order });
  res.json(order);
});

// ================= SERVER ROUTES =================
app.get('/api/server/orders/ready', authenticateToken, requireRole(['ADMIN', 'SERVER']), (req: Request, res: Response) => {
  db = loadDb();
  const readyOrders = db.orders.filter(o => ['READY', 'OUT_FOR_DELIVERY'].includes(o.orderStatus));
  res.json(readyOrders);
});

app.get('/api/server/orders/assigned', authenticateToken, requireRole(['ADMIN', 'SERVER']), (req: any, res: Response) => {
  db = loadDb();
  const assigned = db.orders.filter(o => o.assignedServerId === req.user.id);
  res.json(assigned);
});

app.patch('/api/server/orders/:id/assign', authenticateToken, requireRole(['ADMIN', 'SERVER']), (req: any, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.assignedServerId = req.user.id;
  order.assignedServerName = req.user.fullName;
  order.updatedAt = new Date().toISOString();
  saveDb(db);
  io.emit('order_status_updated', order);
  res.json(order);
});

app.patch('/api/server/orders/:id/out-for-delivery', authenticateToken, requireRole(['ADMIN', 'SERVER']), (req: any, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.assignedServerId = req.user.id;
  order.assignedServerName = req.user.fullName;
  order.orderStatus = 'OUT_FOR_DELIVERY';
  order.updatedAt = new Date().toISOString();
  saveDb(db);
  io.emit('order_status_updated', order);
  res.json(order);
});

app.patch('/api/server/orders/:id/served', authenticateToken, requireRole(['ADMIN', 'SERVER']), (req: any, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.orderStatus = 'SERVED';
  order.paymentStatus = 'PAID'; // Automatically mark paid upon serving for cash/counter flow
  order.updatedAt = new Date().toISOString();

  // If dine-in, release table
  if (order.tableId) {
    const table = db.cafeTables.find(t => t.id === order.tableId);
    if (table) {
      table.status = 'AVAILABLE';
    }
  }

  saveDb(db);
  io.emit('order_status_updated', order);
  res.json(order);
});

// ================= PAYMENT ROUTES =================
app.post('/api/payments/:orderId/cash/confirm', authenticateToken, requireRole(['ADMIN', 'SERVER']), (req: Request, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.paymentStatus = 'PAID';
  order.updatedAt = new Date().toISOString();
  saveDb(db);
  io.emit('order_status_updated', order);
  res.json({ message: 'Payment confirmed successfully', order });
});

app.get('/api/payments/:orderId', authenticateToken, (req: any, res: Response) => {
  db = loadDb();
  const order = db.orders.find(o => o.id === req.params.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (req.user.role === 'CUSTOMER' && order.customerId !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json({ orderId: order.id, paymentStatus: order.paymentStatus, paymentMethod: order.paymentMethod, totalAmount: order.totalAmount });
});

// Vite middleware integration for dev mode
async function startServer() {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true }
  });
  app.use(vite.middlewares);

  const PORT = Number(process.env.PORT || 3000);
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VAMARA Server running on port ${PORT}`);
  });
}

startServer();
