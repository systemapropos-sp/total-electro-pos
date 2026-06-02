import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { orders, orderItems, installmentPayments } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";

export const orderRouter = createRouter({
  list: publicQuery.input(z.object({ businessId: z.number() }).optional()).query(async ({ input }) => {
    return getDb().query.orders.findMany({ where: input?.businessId ? eq(orders.businessId, input.businessId) : undefined, with: { customer: true, items: true, payments: true }, orderBy: [desc(orders.createdAt)] });
  }),
  create: publicQuery.input(z.object({ businessId: z.number(), branchId: z.number().optional(), customerId: z.number().optional(), userId: z.number(), orderNumber: z.string(), items: z.array(z.object({ productId: z.number(), productName: z.string(), sku: z.string().optional(), quantity: z.number().min(1), unitPrice: z.string(), costPrice: z.string().optional(), totalPrice: z.string() })), subtotal: z.string(), taxAmount: z.string(), total: z.string(), paymentMethod: z.enum(["cash", "card", "digital", "mixed"]).optional() })).mutation(async ({ input }) => {
    const db = getDb(); const { items, ...orderData } = input; const [{ id: orderId }] = await db.insert(orders).values(orderData).$returningId();
    for (const item of items) await db.insert(orderItems).values({ ...item, orderId });
    return db.query.orders.findFirst({ where: eq(orders.id, orderId), with: { items: true } });
  }),
  updateStatus: publicQuery.input(z.object({ id: z.number(), status: z.enum(["pending", "processing", "completed", "cancelled", "on_hold", "refunded"]) })).mutation(async ({ input }) => {
    const db = getDb(); await db.update(orders).set({ status: input.status }).where(eq(orders.id, input.id));
    return db.query.orders.findFirst({ where: eq(orders.id, input.id) });
  }),
  getPendingInstallments: publicQuery.input(z.object({ businessId: z.number() })).query(async ({ input }) => {
    return getDb().query.orders.findMany({ where: and(eq(orders.businessId, input.businessId), eq(orders.isInstallment, true), eq(orders.paymentStatus, "partial")), with: { customer: true, installmentPayments: true }, orderBy: [desc(orders.createdAt)] });
  }),
});
