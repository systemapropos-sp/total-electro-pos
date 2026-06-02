import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { orders, products, customers } from "@db/schema";
import { eq } from "drizzle-orm";

export const dashboardRouter = createRouter({
  getStats: publicQuery.input(z.object({ businessId: z.number() })).query(async ({ input }) => {
    const db = getDb();
    const allOrders = await db.query.orders.findMany({ where: eq(orders.businessId, input.businessId) });
    const totalSales = allOrders.reduce((a, o) => a + parseFloat(o.total), 0);
    const today = new Date().toISOString().split("T")[0];
    const todayOrders = allOrders.filter(o => new Date(o.createdAt).toISOString().split("T")[0] === today);
    const todaySales = todayOrders.reduce((a, o) => a + parseFloat(o.total), 0);
    const totalProducts = (await db.query.products.findMany({ where: eq(products.businessId, input.businessId) })).length;
    const totalCustomers = (await db.query.customers.findMany({ where: eq(customers.businessId, input.businessId) })).length;
    const pendingInstallments = allOrders.filter(o => o.isInstallment && o.paymentStatus === "partial").length;
    return { totalSales, totalOrders: allOrders.length, completedOrders: allOrders.filter(o => o.status === "completed").length, totalProducts, totalCustomers, pendingInstallments, todaySales, todayOrders: todayOrders.length };
  }),
  getSalesChart: publicQuery.input(z.object({ businessId: z.number(), days: z.number().default(7) })).query(async ({ input }) => {
    const allOrders = await getDb().query.orders.findMany({ where: eq(orders.businessId, input.businessId) });
    const salesByDay: Record<string, number> = {};
    for (const o of allOrders) { const d = new Date(o.createdAt).toISOString().split("T")[0]; salesByDay[d] = (salesByDay[d] || 0) + parseFloat(o.total); }
    return Object.entries(salesByDay).map(([date, amount]) => ({ date, amount })).sort((a, b) => a.date.localeCompare(b.date));
  }),
  getTopProducts: publicQuery.input(z.object({ businessId: z.number(), limit: z.number().default(5) })).query(async ({ input }) => {
    const items = await getDb().query.orderItems.findMany({ with: { product: true } });
    const productSales: Record<number, { name: string; quantity: number; revenue: number }> = {};
    for (const item of items) { if (!item.productId) continue; if (!productSales[item.productId]) productSales[item.productId] = { name: item.productName, quantity: 0, revenue: 0 }; productSales[item.productId].quantity += item.quantity; productSales[item.productId].revenue += parseFloat(item.totalPrice); }
    return Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, input.limit);
  }),
  getPaymentMethods: publicQuery.input(z.object({ businessId: z.number() })).query(async ({ input }) => {
    const allOrders = await getDb().query.orders.findMany({ where: eq(orders.businessId, input.businessId) });
    const methods: Record<string, number> = {};
    for (const o of allOrders) { const m = o.paymentMethod || "cash"; methods[m] = (methods[m] || 0) + parseFloat(o.total); }
    return Object.entries(methods).map(([method, amount]) => ({ method, amount }));
  }),
});
