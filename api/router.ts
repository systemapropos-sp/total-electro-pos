import { authRouter } from "./auth-router";
import { createRouter, publicQuery } from "./middleware";
import { productRouter } from "./productRouter";
import { categoryRouter } from "./categoryRouter";
import { customerRouter } from "./customerRouter";
import { orderRouter } from "./orderRouter";
import { employeeRouter } from "./employeeRouter";
import { dashboardRouter } from "./dashboardRouter";
import { supplierRouter } from "./supplierRouter";
import { businessRouter } from "./businessRouter";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  product: productRouter,
  category: categoryRouter,
  customer: customerRouter,
  order: orderRouter,
  employee: employeeRouter,
  dashboard: dashboardRouter,
  supplier: supplierRouter,
  business: businessRouter,
});

export type AppRouter = typeof appRouter;
