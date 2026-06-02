import { relations } from "drizzle-orm";
import { businesses, branches, businessUsers, categories, products, customers, orders, orderItems, payments, installmentPayments, suppliers, purchases, purchaseItems, timeClock, payroll, employeeLoans, inventoryTransfers } from "./schema";

export const businessesRelations = relations(businesses, ({ many }) => ({
  branches: many(branches), users: many(businessUsers), categories: many(categories),
  products: many(products), customers: many(customers), orders: many(orders), suppliers: many(suppliers),
}));
export const branchesRelations = relations(branches, ({ one, many }) => ({
  business: one(businesses, { fields: [branches.businessId], references: [businesses.id] }),
  orders: many(orders),
}));
export const businessUsersRelations = relations(businessUsers, ({ one }) => ({
  business: one(businesses, { fields: [businessUsers.businessId], references: [businesses.id] }),
}));
export const categoriesRelations = relations(categories, ({ one }) => ({
  business: one(businesses, { fields: [categories.businessId], references: [businesses.id] }),
}));
export const productsRelations = relations(products, ({ one }) => ({
  business: one(businesses, { fields: [products.businessId], references: [businesses.id] }),
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
}));
export const customersRelations = relations(customers, ({ one }) => ({
  business: one(businesses, { fields: [customers.businessId], references: [businesses.id] }),
}));
export const ordersRelations = relations(orders, ({ one, many }) => ({
  business: one(businesses, { fields: [orders.businessId], references: [businesses.id] }),
  customer: one(customers, { fields: [orders.customerId], references: [customers.id] }),
  user: one(businessUsers, { fields: [orders.userId], references: [businessUsers.id] }),
  items: many(orderItems), payments: many(payments), installmentPayments: many(installmentPayments),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));
export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));
export const installmentPaymentsRelations = relations(installmentPayments, ({ one }) => ({
  order: one(orders, { fields: [installmentPayments.orderId], references: [orders.id] }),
  customer: one(customers, { fields: [installmentPayments.customerId], references: [customers.id] }),
}));
export const suppliersRelations = relations(suppliers, ({ one, many }) => ({
  business: one(businesses, { fields: [suppliers.businessId], references: [businesses.id] }),
  purchases: many(purchases),
}));
export const purchasesRelations = relations(purchases, ({ one, many }) => ({
  supplier: one(suppliers, { fields: [purchases.supplierId], references: [suppliers.id] }),
  items: many(purchaseItems),
}));
export const purchaseItemsRelations = relations(purchaseItems, ({ one }) => ({
  purchase: one(purchases, { fields: [purchaseItems.purchaseId], references: [purchases.id] }),
}));
export const timeClockRelations = relations(timeClock, ({ one }) => ({
  business: one(businesses, { fields: [timeClock.businessId], references: [businesses.id] }),
  user: one(businessUsers, { fields: [timeClock.userId], references: [businessUsers.id] }),
}));
export const payrollRelations = relations(payroll, ({ one }) => ({
  business: one(businesses, { fields: [payroll.businessId], references: [businesses.id] }),
  user: one(businessUsers, { fields: [payroll.userId], references: [businessUsers.id] }),
}));
export const employeeLoansRelations = relations(employeeLoans, ({ one }) => ({
  business: one(businesses, { fields: [employeeLoans.businessId], references: [businesses.id] }),
  user: one(businessUsers, { fields: [employeeLoans.userId], references: [businessUsers.id] }),
}));
export const inventoryTransfersRelations = relations(inventoryTransfers, ({ one }) => ({
  business: one(businesses, { fields: [inventoryTransfers.businessId], references: [businesses.id] }),
}));
