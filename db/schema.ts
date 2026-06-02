import {
  mysqlTable, mysqlEnum, serial, varchar, text, timestamp, bigint, int, decimal, boolean, json, date,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const businesses = mysqlTable("businesses", {
  id: serial("id").primaryKey(),
  uuid: varchar("uuid", { length: 36 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  taxId: varchar("tax_id", { length: 50 }),
  logo: text("logo"),
  currency: varchar("currency", { length: 10 }).default("USD").notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("8.00").notNull(),
  language: varchar("language", { length: 10 }).default("en").notNull(),
  receiptHeader: text("receipt_header"),
  receiptFooter: text("receipt_footer"),
  themeColor: varchar("theme_color", { length: 20 }).default("#E87040"),
  isActive: boolean("is_active").default(true).notNull(),
  subscriptionPlan: mysqlEnum("subscription_plan", ["free", "basic", "pro", "enterprise"]).default("free").notNull(),
  subscriptionExpiry: timestamp("subscription_expiry"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});
export type Business = typeof businesses.$inferSelect;

export const branches = mysqlTable("branches", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  isMain: boolean("is_main").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type Branch = typeof branches.$inferSelect;

export const businessUsers = mysqlTable("business_users", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  pin: varchar("pin", { length: 4 }).notNull(),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["admin", "manager", "cashier", "employee"]).default("cashier").notNull(),
  permissions: json("permissions").$type<string[]>(),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }).default("0.00"),
  salary: decimal("salary", { precision: 10, scale: 2 }).default("0.00"),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default("0.00"),
  isActive: boolean("is_active").default(true).notNull(),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});
export type BusinessUser = typeof businessUsers.$inferSelect;

export const categories = mysqlTable("categories", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull(),
  icon: varchar("icon", { length: 100 }),
  color: varchar("color", { length: 20 }),
  parentId: bigint("parent_id", { mode: "number", unsigned: true }),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type Category = typeof categories.$inferSelect;

export const products = mysqlTable("products", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  categoryId: bigint("category_id", { mode: "number", unsigned: true }),
  name: varchar("name", { length: 255 }).notNull(),
  sku: varchar("sku", { length: 100 }).notNull(),
  barcode: varchar("barcode", { length: 100 }),
  description: text("description"),
  image: text("image"),
  costPrice: decimal("cost_price", { precision: 12, scale: 2 }).default("0.00").notNull(),
  salePrice: decimal("sale_price", { precision: 12, scale: 2 }).default("0.00").notNull(),
  wholesalePrice: decimal("wholesale_price", { precision: 12, scale: 2 }),
  stockQuantity: int("stock_quantity").default(0).notNull(),
  minStockLevel: int("min_stock_level").default(5),
  unit: varchar("unit", { length: 50 }).default("piece"),
  isActive: boolean("is_active").default(true).notNull(),
  isFeatured: boolean("is_featured").default(false),
  allowInstallments: boolean("allow_installments").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});
export type Product = typeof products.$inferSelect;

export const customers = mysqlTable("customers", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  idNumber: varchar("id_number", { length: 50 }),
  creditLimit: decimal("credit_limit", { precision: 12, scale: 2 }).default("0.00"),
  loyaltyPoints: int("loyalty_points").default(0),
  notes: text("notes"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});
export type Customer = typeof customers.$inferSelect;

export const orders = mysqlTable("orders", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  branchId: bigint("branch_id", { mode: "number", unsigned: true }),
  customerId: bigint("customer_id", { mode: "number", unsigned: true }),
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  orderNumber: varchar("order_number", { length: 50 }).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "cancelled", "on_hold", "refunded"]).default("pending").notNull(),
  paymentStatus: mysqlEnum("payment_status", ["pending", "partial", "paid", "overdue"]).default("pending").notNull(),
  paymentMethod: mysqlEnum("payment_method", ["cash", "card", "digital", "mixed"]).default("cash"),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).default("0.00").notNull(),
  discountAmount: decimal("discount_amount", { precision: 12, scale: 2 }).default("0.00"),
  discountType: mysqlEnum("discount_type", ["percent", "fixed"]),
  discountValue: decimal("discount_value", { precision: 12, scale: 2 }).default("0.00"),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }).default("0.00").notNull(),
  total: decimal("total", { precision: 12, scale: 2 }).default("0.00").notNull(),
  paidAmount: decimal("paid_amount", { precision: 12, scale: 2 }).default("0.00").notNull(),
  changeDue: decimal("change_due", { precision: 12, scale: 2 }).default("0.00"),
  isInstallment: boolean("is_installment").default(false),
  installmentPlan: mysqlEnum("installment_plan", ["weekly", "biweekly", "monthly"]),
  installmentMonths: int("installment_months"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});
export type Order = typeof orders.$inferSelect;

export const orderItems = mysqlTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: bigint("order_id", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
  productName: varchar("product_name", { length: 255 }).notNull(),
  sku: varchar("sku", { length: 100 }),
  quantity: int("quantity").default(1).notNull(),
  unitPrice: decimal("unit_price", { precision: 12, scale: 2 }).notNull(),
  costPrice: decimal("cost_price", { precision: 12, scale: 2 }).default("0.00"),
  discountAmount: decimal("discount_amount", { precision: 12, scale: 2 }).default("0.00"),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type OrderItem = typeof orderItems.$inferSelect;

export const payments = mysqlTable("payments", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  orderId: bigint("order_id", { mode: "number", unsigned: true }).notNull(),
  customerId: bigint("customer_id", { mode: "number", unsigned: true }),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: mysqlEnum("payment_method", ["cash", "card", "digital", "bank_transfer"]).notNull(),
  reference: varchar("reference", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type Payment = typeof payments.$inferSelect;

export const installmentPayments = mysqlTable("installment_payments", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  orderId: bigint("order_id", { mode: "number", unsigned: true }).notNull(),
  customerId: bigint("customer_id", { mode: "number", unsigned: true }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: mysqlEnum("payment_method", ["cash", "card", "digital", "bank_transfer"]).notNull(),
  reference: varchar("reference", { length: 255 }),
  notes: text("notes"),
  dueDate: date("due_date"),
  paidAt: timestamp("paid_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type InstallmentPayment = typeof installmentPayments.$inferSelect;

export const suppliers = mysqlTable("suppliers", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  contactName: varchar("contact_name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  taxId: varchar("tax_id", { length: 50 }),
  paymentTerms: varchar("payment_terms", { length: 100 }),
  notes: text("notes"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type Supplier = typeof suppliers.$inferSelect;

export const purchases = mysqlTable("purchases", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  supplierId: bigint("supplier_id", { mode: "number", unsigned: true }).notNull(),
  branchId: bigint("branch_id", { mode: "number", unsigned: true }),
  purchaseNumber: varchar("purchase_number", { length: 50 }).notNull(),
  status: mysqlEnum("status", ["ordered", "received", "partial", "cancelled"]).default("ordered").notNull(),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).default("0.00").notNull(),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }).default("0.00"),
  total: decimal("total", { precision: 12, scale: 2 }).default("0.00").notNull(),
  paidAmount: decimal("paid_amount", { precision: 12, scale: 2 }).default("0.00"),
  notes: text("notes"),
  orderDate: date("order_date"),
  receivedDate: date("received_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type Purchase = typeof purchases.$inferSelect;

export const purchaseItems = mysqlTable("purchase_items", {
  id: serial("id").primaryKey(),
  purchaseId: bigint("purchase_id", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("product_id", { mode: "number", unsigned: true }),
  productName: varchar("product_name", { length: 255 }).notNull(),
  quantity: int("quantity").default(1).notNull(),
  unitCost: decimal("unit_cost", { precision: 12, scale: 2 }).notNull(),
  totalCost: decimal("total_cost", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type PurchaseItem = typeof purchaseItems.$inferSelect;

export const timeClock = mysqlTable("time_clock", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  clockIn: timestamp("clock_in").defaultNow().notNull(),
  clockOut: timestamp("clock_out"),
  totalHours: decimal("total_hours", { precision: 5, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type TimeClock = typeof timeClock.$inferSelect;

export const payroll = mysqlTable("payroll", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  baseSalary: decimal("base_salary", { precision: 12, scale: 2 }).default("0.00").notNull(),
  hoursWorked: decimal("hours_worked", { precision: 5, scale: 2 }).default("0.00"),
  overtimeHours: decimal("overtime_hours", { precision: 5, scale: 2 }).default("0.00"),
  overtimePay: decimal("overtime_pay", { precision: 12, scale: 2 }).default("0.00"),
  commission: decimal("commission", { precision: 12, scale: 2 }).default("0.00"),
  bonus: decimal("bonus", { precision: 12, scale: 2 }).default("0.00"),
  deductions: decimal("deductions", { precision: 12, scale: 2 }).default("0.00"),
  advanceDeduction: decimal("advance_deduction", { precision: 12, scale: 2 }).default("0.00"),
  grossPay: decimal("gross_pay", { precision: 12, scale: 2 }).default("0.00").notNull(),
  netPay: decimal("net_pay", { precision: 12, scale: 2 }).default("0.00").notNull(),
  status: mysqlEnum("status", ["draft", "approved", "paid"]).default("draft").notNull(),
  paidAt: timestamp("paid_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type Payroll = typeof payroll.$inferSelect;

export const employeeLoans = mysqlTable("employee_loans", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  remainingAmount: decimal("remaining_amount", { precision: 12, scale: 2 }).notNull(),
  reason: text("reason"),
  status: mysqlEnum("status", ["active", "paid", "cancelled"]).default("active").notNull(),
  deductedFromPayroll: boolean("deducted_from_payroll").default(false),
  monthlyDeduction: decimal("monthly_deduction", { precision: 12, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});
export type EmployeeLoan = typeof employeeLoans.$inferSelect;

export const inventoryTransfers = mysqlTable("inventory_transfers", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  fromBranchId: bigint("from_branch_id", { mode: "number", unsigned: true }).notNull(),
  toBranchId: bigint("to_branch_id", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
  quantity: int("quantity").notNull(),
  status: mysqlEnum("status", ["pending", "shipped", "received", "cancelled"]).default("pending").notNull(),
  notes: text("notes"),
  createdBy: bigint("created_by", { mode: "number", unsigned: true }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});
export type InventoryTransfer = typeof inventoryTransfers.$inferSelect;

export const favorites = mysqlTable("favorites", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  productId: bigint("product_id", { mode: "number", unsigned: true }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const activityLogs = mysqlTable("activity_logs", {
  id: serial("id").primaryKey(),
  businessId: bigint("business_id", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("user_id", { mode: "number", unsigned: true }),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entity_type", { length: 50 }),
  entityId: bigint("entity_id", { mode: "number", unsigned: true }),
  details: text("details"),
  ipAddress: varchar("ip_address", { length: 45 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export type ActivityLog = typeof activityLogs.$inferSelect;
